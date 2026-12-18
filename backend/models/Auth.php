<?php
final class Auth{
 const START_RATING=1000;
 static function register(string $name,string $pass,string $avatar='🙂'):array{
  if(!preg_match('/^[A-Za-z0-9_]{3,16}$/',$name))return['error'=>'Username must be 3-16 letters, numbers or underscores.'];
  if(strlen($pass)<8||strlen($pass)>72)return['error'=>'Password must be 8-72 characters.'];
  try{$id=tx(function(PDO $d)use($name,$pass,$avatar){$d->prepare('INSERT INTO users(username,password_hash) VALUES(?,?)')->execute([$name,password_hash($pass,PASSWORD_DEFAULT)]);$id=(int)$d->lastInsertId();
   $d->prepare('INSERT INTO player_profiles(user_id,avatar) VALUES(?,?)')->execute([$id,mb_substr($avatar,0,2)?:'🙂']);$d->prepare('INSERT INTO player_statistics(user_id,rating,peak_rating) VALUES(?,?,?)')->execute([$id,self::START_RATING,self::START_RATING]);return $id;});}
  catch(PDOException $e){if($e->getCode()==='23000')return['error'=>'That username is taken.'];throw $e;}
  return['token'=>self::issue($id),'user'=>self::publicUser($id)];}
 static function login(string $name,string $pass):array{$s=db()->prepare('SELECT id,password_hash FROM users WHERE username=?');$s->execute([$name]);$u=$s->fetch();
  if(!$u||!password_verify($pass,$u['password_hash']))return['error'=>'Wrong username or password.'];db()->prepare('UPDATE users SET last_login=NOW() WHERE id=?')->execute([$u['id']]);
  return['token'=>self::issue((int)$u['id']),'user'=>self::publicUser((int)$u['id'])];}
 static function issue(int $id):string{$t=bin2hex(random_bytes(32));db()->prepare('INSERT INTO auth_tokens(user_id,token_hash,expires_at) VALUES(?,?,NOW()+INTERVAL 7 DAY)')->execute([$id,hash('sha256',$t)]);return $t;}
 static function user(?string $t):?array{if(!$t)return null;$s=db()->prepare('SELECT u.id,u.username FROM auth_tokens a JOIN users u ON u.id=a.user_id WHERE a.token_hash=? AND a.expires_at>NOW()');$s->execute([hash('sha256',$t)]);return $s->fetch()?:null;}
 static function bearer():?string{$h=$_SERVER['HTTP_AUTHORIZATION']??'';return preg_match('/^Bearer\s+(\S+)$/',$h,$m)?$m[1]:null;}
 static function require():array{$u=self::user(self::bearer());if(!$u)out(['error'=>'Please log in.'],401);return $u;}
 static function logout(?string $t):void{if($t)db()->prepare('DELETE FROM auth_tokens WHERE token_hash=?')->execute([hash('sha256',$t)]);}
 static function publicUser(int $id):array{$s=db()->prepare('SELECT u.id,u.username,p.avatar,s.rating FROM users u JOIN player_profiles p ON p.user_id=u.id JOIN player_statistics s ON s.user_id=u.id WHERE u.id=?');$s->execute([$id]);$r=$s->fetch();$r['tier']=Stats::tier((int)$r['rating']);return $r;}
}
