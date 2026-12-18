<?php
final class MatchmakingHandler{
 /** Called about once a second: pair queued players (data lives in MySQL) and tell both sockets which room to join. */
 static function tick(WsServer $s):void{foreach(Queue::pair()as[$code,$a,$b]){$s->toUser($a,['t'=>'matched','code'=>$code]);$s->toUser($b,['t'=>'matched','code'=>$code]);}
  db()->exec("UPDATE multiplayer_rooms SET status='closed' WHERE is_private=0 AND status='ready' AND updated_at<NOW()-INTERVAL 60 SECOND");
  foreach($s->rooms as $code=>$r)if($r['status']==='lobby')foreach($r['players']as $i=>$p)if($p&&$p['disc']&&microtime(true)-$p['disc']>60){Rooms::leave($p['uid']);$s->rooms[$code]['players'][$i]=null;if(!array_filter($s->rooms[$code]['players']))unset($s->rooms[$code]);else RoomHandler::broadcast($s,$s->rooms[$code]);}}
}
