<?php
final class Rooms{
 static function validLoadout($l):?array{if(!is_array($l))return null;$ch=$l['ch']??-1;$sk=$l['skills']??[];$u=$l['ult']??'';if(!is_int($ch)||$ch<0||$ch>3||!is_array($sk)||count($sk)!==2||!is_int($sk[0]??null)||!is_int($sk[1]??null)||$sk[0]===$sk[1]||min($sk)<0||max($sk)>7||!in_array($u,['frozen','swap'],true))return null;return['ch'=>$ch,'skills'=>[$sk[0],$sk[1]],'ult'=>$u];}
 /** Is the user already in an active room, queue or playing match? */
 static function busy(PDO $d,int $uid):bool{$s=$d->prepare("SELECT 1 FROM multiplayer_rooms WHERE (host_id=? OR guest_id=?) AND status IN('waiting','ready','playing') UNION SELECT 1 FROM matchmaking_queue WHERE user_id=? LIMIT 1");$s->execute([$uid,$uid,$uid]);return(bool)$s->fetchColumn();}
 static function code():string{$a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';$c='';for($i=0;$i<6;$i++)$c.=$a[random_int(0,strlen($a)-1)];return $c;}
 static function create(int $uid,bool $ranked,int $ft,bool $private,array $loadout):array{
  $ranked=false; // Ranked games are only created by matchmaking: private ranked rooms would allow rating farming between friends or alt accounts.
  if(!in_array($ft,[1,3,5,7,10],true))return['error'=>'Invalid FT.'];
  return tx(function(PDO $d)use($uid,$ranked,$ft,$private,$loadout){if(self::busy($d,$uid))return['error'=>'You are already in a room, queue or match.'];
   for($i=0;$i<8;$i++){$code=self::code();try{$d->prepare('INSERT INTO multiplayer_rooms(code,host_id,ranked,is_private,ft,host_loadout) VALUES(?,?,?,?,?,?)')->execute([$code,$uid,(int)$ranked,(int)$private,$ft,json_encode($loadout)]);return['code'=>$code];}catch(PDOException $e){if($e->getCode()!=='23000')throw $e;}}
   return['error'=>'Could not create a room, try again.'];});}
 static function join(int $uid,string $code,array $loadout):array{$code=strtoupper(trim($code));
  return tx(function(PDO $d)use($uid,$code,$loadout){$s=$d->prepare('SELECT * FROM multiplayer_rooms WHERE code=? FOR UPDATE');$s->execute([$code]);$r=$s->fetch();
   if(!$r||$r['status']==='closed'||$r['status']==='finished')return['error'=>'That room does not exist.'];if($r['host_id']==$uid||$r['guest_id']==$uid)return['code'=>$code];
   if($r['status']==='playing')return['error'=>'That match has already started.'];if($r['guest_id']!==null)return['error'=>'That room is full.'];
   if(self::busy($d,$uid))return['error'=>'You are already in a room, queue or match.'];
   $d->prepare("UPDATE multiplayer_rooms SET guest_id=?,guest_loadout=?,status='ready' WHERE id=?")->execute([$uid,json_encode($loadout),$r['id']]);return['code'=>$code];});}
 static function leave(int $uid):array{return tx(function(PDO $d)use($uid){$s=$d->prepare("SELECT * FROM multiplayer_rooms WHERE (host_id=? OR guest_id=?) AND status IN('waiting','ready','playing') FOR UPDATE");$s->execute([$uid,$uid]);$r=$s->fetch();if(!$r)return['ok'=>true];
   if($r['status']==='playing')return['error'=>'A match is in progress. Leaving it counts as a forfeit and is handled by the game server.'];
   if($r['host_id']==$uid)$d->prepare("UPDATE multiplayer_rooms SET status='closed' WHERE id=?")->execute([$r['id']]);else $d->prepare("UPDATE multiplayer_rooms SET guest_id=NULL,guest_loadout=NULL,status='waiting' WHERE id=?")->execute([$r['id']]);return['ok'=>true];});}
 static function find(string $code):?array{$s=db()->prepare('SELECT * FROM multiplayer_rooms WHERE code=?');$s->execute([$code]);return $s->fetch()?:null;}
}
