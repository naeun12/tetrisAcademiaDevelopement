<?php
final class Queue{
 static function enqueue(int $uid,bool $ranked,array $loadout):array{return tx(function(PDO $d)use($uid,$ranked,$loadout){if(Rooms::busy($d,$uid))return['error'=>'You are already searching or in a room or match.'];
  $r=$d->prepare('SELECT rating FROM player_statistics WHERE user_id=?');$r->execute([$uid]);$d->prepare('INSERT INTO matchmaking_queue(user_id,ranked,rating,loadout) VALUES(?,?,?,?)')->execute([$uid,(int)$ranked,(int)$r->fetchColumn(),json_encode($loadout)]);return['queued'=>true];});}
 static function cancel(int $uid):void{db()->prepare('DELETE FROM matchmaking_queue WHERE user_id=?')->execute([$uid]);}
 /** Pair waiting players of the same queue. The rating window starts at 100 and grows 25 per second waited; casual ignores rating. Returns [[codeRoomRow,hostId,guestId],...]. */
 static function pair():array{return tx(function(PDO $d){$d->exec('DELETE FROM matchmaking_queue WHERE joined_at<NOW()-INTERVAL 180 SECOND');
  $rows=$d->query('SELECT *,TIMESTAMPDIFF(SECOND,joined_at,NOW()) waited FROM matchmaking_queue ORDER BY joined_at FOR UPDATE')->fetchAll();$used=[];$out=[];
  foreach($rows as $i=>$a){if(isset($used[$i]))continue;foreach($rows as $j=>$b){if($j<=$i||isset($used[$j])||$a['ranked']!=$b['ranked'])continue;
    if($a['ranked']&&abs($a['rating']-$b['rating'])>100+25*max($a['waited'],$b['waited']))continue;
    $used[$i]=$used[$j]=1;$code=Rooms::code();$d->prepare("INSERT INTO multiplayer_rooms(code,host_id,guest_id,ranked,is_private,ft,status,host_loadout,guest_loadout) VALUES(?,?,?,?,0,3,'ready',?,?)")->execute([$code,$a['user_id'],$b['user_id'],$a['ranked'],$a['loadout'],$b['loadout']]);
    $d->prepare('DELETE FROM matchmaking_queue WHERE user_id IN(?,?)')->execute([$a['user_id'],$b['user_id']]);$out[]=[$code,(int)$a['user_id'],(int)$b['user_id']];break;}}
  return $out;});}
}
