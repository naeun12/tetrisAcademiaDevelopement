<?php
// php websocket/server.php  -- persistent WebSocket game server (PHP 8.2+, no Composer packages required).
require __DIR__.'/../config/env.php';require __DIR__.'/../config/database.php';
foreach(['Auth','Stats','Rooms','Queue','Matches','Sim']as $m)require __DIR__."/../models/$m.php";
require __DIR__.'/Ws.php';foreach(['room','matchmaking','game']as $h)require __DIR__."/handlers/$h-handler.php";

final class WsServer{
 public array $clients=[],$rooms=[],$byUser=[];private $sock;private int $nid=1;
 function send(int $cid,array $m):void{if(isset($this->clients[$cid]))$this->clients[$cid]['out'].=Ws::encode(json_encode($m));}
 function toUser(int $uid,array $m):void{if(isset($this->byUser[$uid]))$this->send($this->byUser[$uid],$m);}
 function close(int $cid):void{if(!isset($this->clients[$cid]))return;$this->clients[$cid]['closing']=true;$this->clients[$cid]['out'].=Ws::encode('',8);}
 private function drop(int $cid):void{if(!isset($this->clients[$cid]))return;try{RoomHandler::disconnect($this,$cid);}catch(Throwable $e){error_log($e);}@fclose($this->clients[$cid]['s']);unset($this->clients[$cid]);}
 private function message(int $cid,array $m):void{$t=$m['t']??'';$c=$this->clients[$cid];if($t!=='auth'&&$t!=='ping'&&!$c['uid']){$this->send($cid,['t'=>'error','msg'=>'Authenticate first.']);return;}
  match($t){'auth'=>RoomHandler::auth($this,$cid,$m),'ping'=>$this->send($cid,['t'=>'pong','ts'=>(int)(microtime(true)*1000),'echo'=>$m['ts']??null]),'join'=>RoomHandler::join($this,$cid,$m),'ready'=>RoomHandler::ready($this,$cid,$m),'start'=>RoomHandler::start($this,$cid),
   'in'=>GameHandler::input($this,$cid,$m),'leave'=>RoomHandler::leave($this,$cid),'rematch'=>GameHandler::rematch($this,$cid),default=>null};}
 function run():void{Matches::recoverOrphans();$host=env('WS_HOST','0.0.0.0');$port=(int)env('WS_PORT','8081');$this->sock=stream_socket_server("tcp://$host:$port",$en,$es);if(!$this->sock)die("listen failed: $es\n");stream_set_blocking($this->sock,false);
  $allowed=array_map('trim',explode(',',env('ALLOWED_ORIGINS','*')));echo "Riftstack WebSocket server on $host:$port\n";$last=microtime(true);$mm=0;
  while(true){$r=[$this->sock];$w=[];foreach($this->clients as $c){$r[]=$c['s'];if($c['out']!=='')$w[]=$c['s'];}$x=null;
   if(@stream_select($r,$w,$x,0,8000)){foreach($r as $sk){if($sk===$this->sock){if($cs=@stream_socket_accept($this->sock,0)){stream_set_blocking($cs,false);$id=$this->nid++;$this->clients[$id]=['s'=>$cs,'buf'=>'','hs'=>false,'out'=>'','uid'=>null,'name'=>null,'room'=>null];}continue;}
     $cid=array_search($sk,array_column($this->clients,'s'),true);$cid=$cid===false?null:array_keys($this->clients)[$cid];if($cid===null)continue;$d=@fread($sk,65536);if($d===''||$d===false){if(feof($sk))$this->drop($cid);continue;}
     $c=&$this->clients[$cid];$c['buf'].=$d;if(!$c['hs']){if(!str_contains($c['buf'],"\r\n\r\n"))continue;$hs=Ws::handshake($c['buf'],$allowed);if(!$hs){@fwrite($sk,"HTTP/1.1 400 Bad Request\r\n\r\n");$this->drop($cid);continue;}@fwrite($sk,$hs);$c['hs']=true;$c['buf']='';continue;}
     [$frames,$c['buf'],$ok]=Ws::decode($c['buf']);if(!$ok){$this->drop($cid);continue;}unset($c);
     foreach($frames as[$op,$pl]){if(!isset($this->clients[$cid]))break;if($op===8){$this->drop($cid);break;}if($op===9){$this->clients[$cid]['out'].=Ws::encode($pl,10);continue;}if($op!==1)continue;$m=json_decode($pl,true);if(!is_array($m))continue;
      try{$this->message($cid,$m);}catch(Throwable $e){error_log($e);db(true);$this->send($cid,['t'=>'error','msg'=>'Server error.']);}}}}
   foreach($this->clients as $cid=>&$c){if($c['out']!==''){$n=@fwrite($c['s'],$c['out']);if($n===false){$this->drop($cid);continue;}$c['out']=substr($c['out'],$n);}if(!empty($c['closing'])&&$c['out']==='')$this->drop($cid);}unset($c);
   $now=microtime(true);$dt=min(50,($now-$last)*1000);$last=$now;
   try{foreach($this->rooms as $code=>&$room){GameHandler::tick($this,$room,$dt,$now);}unset($room);foreach($this->rooms as $code=>$room)if(!array_filter($room['players']))unset($this->rooms[$code]);
    if($now-$mm>=1){$mm=$now;MatchmakingHandler::tick($this);}}catch(Throwable $e){error_log($e);db(true);}}}
}
(new WsServer)->run();
