<?php
final class RoomHandler{
 static function auth(WsServer $s,int $cid,array $m):void{$u=Auth::user($m['token']??null);if(!$u){$s->send($cid,['t'=>'error','msg'=>'Please log in again.','fatal'=>true]);$s->close($cid);return;}
  $old=$s->byUser[$u['id']]??null;if($old&&$old!==$cid){$s->clients[$old]['uid']=null;$s->send($old,['t'=>'error','msg'=>'Signed in from another tab.','fatal'=>true]);$s->close($old);}
  $s->clients[$cid]['uid']=(int)$u['id'];$s->clients[$cid]['name']=$u['username'];$s->byUser[(int)$u['id']]=$cid;$s->send($cid,['t'=>'authed','user'=>Auth::publicUser((int)$u['id'])]);
  $best=null;$rank=['playing'=>4,'countdown'=>4,'intermission'=>4,'lobby'=>3,'finished'=>1];foreach($s->rooms as $code=>$r)foreach($r['players']as $i=>$p)if($p&&$p['uid']==(int)$u['id']&&($best===null||$rank[$r['status']]>$best[2]))$best=[$code,$i,$rank[$r['status']]];
  if($best)self::attach($s,$s->rooms[$best[0]],$best[1],$cid);}
 /** Drop a player from stale finished rooms once they enter another room. */
 static function evict(WsServer $s,int $uid,string $keep):void{foreach($s->rooms as $code=>$r){if($code===$keep||$r['status']!=='finished')continue;foreach($r['players']as $i=>$p)if($p&&$p['uid']===$uid)$s->rooms[$code]['players'][$i]=null;if(!array_filter($s->rooms[$code]['players']))unset($s->rooms[$code]);else self::broadcast($s,$s->rooms[$code]);}}
 static function attach(WsServer $s,array &$r,int $i,int $cid):void{$r['players'][$i]['cid']=$cid;$r['players'][$i]['disc']=null;$s->clients[$cid]['room']=$r['code'];self::broadcast($s,$r);if(in_array($r['status'],['playing','countdown','intermission'],true))$s->send($cid,['t'=>'resume']);}
 static function load(WsServer $s,string $code):?array{$row=Rooms::find($code);if(!$row)return null;
  if(!isset($s->rooms[$code])){if(in_array($row['status'],['closed','finished'],true))return null;$s->rooms[$code]=['code'=>$code,'ranked'=>(bool)$row['ranked'],'ft'=>(int)$row['ft'],'host'=>(int)$row['host_id'],'status'=>'lobby','players'=>[null,null],'sim'=>null,'wins'=>[0,0],'n'=>0,'rematch'=>[false,false],'auto'=>!$row['is_private'],'roomId'=>(int)$row['id'],'uuid'=>null,'prior'=>0,'last'=>0];}
  $r=&$s->rooms[$code];foreach([['host_id','host_loadout'],['guest_id','guest_loadout']]as $i=>[$ic,$lc]){$uid=$row[$ic]?(int)$row[$ic]:null;if(!$uid){if($r['players'][$i]&&$r['status']==='lobby')$r['players'][$i]=null;continue;}
   if(!$r['players'][$i]||$r['players'][$i]['uid']!==$uid){$q=db()->prepare('SELECT u.username,p.avatar,s.rating FROM users u JOIN player_profiles p ON p.user_id=u.id JOIN player_statistics s ON s.user_id=u.id WHERE u.id=?');$q->execute([$uid]);$x=$q->fetch();
    $r['players'][$i]=['uid'=>$uid,'name'=>$x['username'],'avatar'=>$x['avatar'],'rating'=>(int)$x['rating'],'cid'=>null,'loadout'=>json_decode($row[$lc],true),'ready'=>$r['auto'],'disc'=>null];}}
  return $s->rooms[$code];}
 static function join(WsServer $s,int $cid,array $m):void{$uid=$s->clients[$cid]['uid']??null;if(!$uid)return;$code=strtoupper((string)($m['code']??''));$r=self::load($s,$code);
  if(!$r){$s->send($cid,['t'=>'error','msg'=>'That room does not exist.']);return;}$i=null;foreach($r['players']as $k=>$p)if($p&&$p['uid']===$uid)$i=$k;
  if($i===null){$s->send($cid,['t'=>'error','msg'=>'You have not joined this room.']);return;}$s->rooms[$code]['players'][$i]['cid']=$cid;$s->rooms[$code]['players'][$i]['disc']=null;$s->clients[$cid]['room']=$code;self::evict($s,$uid,$code);
  self::broadcast($s,$s->rooms[$code]);self::maybeStart($s,$s->rooms[$code]);}
 static function ready(WsServer $s,int $cid,array $m):void{[$r,$i]=self::mine($s,$cid);if(!$r||$r['status']!=='lobby')return;if(isset($m['loadout'])){$l=Rooms::validLoadout($m['loadout']);if(!$l){$s->send($cid,['t'=>'error','msg'=>'Invalid loadout.']);return;}$s->rooms[$r['code']]['players'][$i]['loadout']=$l;}
  $s->rooms[$r['code']]['players'][$i]['ready']=!empty($m['ready']);self::broadcast($s,$s->rooms[$r['code']]);self::maybeStart($s,$s->rooms[$r['code']]);}
 static function start(WsServer $s,int $cid):void{[$r,$i]=self::mine($s,$cid);if(!$r||$r['status']!=='lobby')return;if($r['players'][$i]['uid']!==$r['host']){$s->send($cid,['t'=>'error','msg'=>'Only the host can start.']);return;}
  if(!self::ready2($r)){$s->send($cid,['t'=>'error','msg'=>'Both players must be connected and ready.']);return;}GameHandler::begin($s,$s->rooms[$r['code']]);}
 static function ready2(array $r):bool{foreach($r['players']as $p)if(!$p||$p['cid']===null||!$p['ready'])return false;return true;}
 static function maybeStart(WsServer $s,array &$r):void{if($r['auto']&&$r['status']==='lobby'&&self::ready2($r))GameHandler::begin($s,$r);}
 static function mine(WsServer $s,int $cid):array{$code=$s->clients[$cid]['room']??null;$uid=$s->clients[$cid]['uid']??null;if(!$code||!isset($s->rooms[$code]))return[null,null];foreach($s->rooms[$code]['players']as $i=>$p)if($p&&$p['uid']===$uid)return[$s->rooms[$code],$i];return[null,null];}
 static function leave(WsServer $s,int $cid):void{[$r,$i]=self::mine($s,$cid);if(!$r)return;$code=$r['code'];$uid=$r['players'][$i]['uid'];
  if(in_array($r['status'],['playing','countdown','intermission'],true)){GameHandler::finish($s,$s->rooms[$code],1-$i,'forfeit');}
  $s->clients[$cid]['room']=null;if($r['status']==='lobby'||$s->rooms[$code]['status']==='finished'){if($s->rooms[$code]['status']==='lobby')Rooms::leave($uid);$s->rooms[$code]['players'][$i]=null;}
  if(!array_filter($s->rooms[$code]['players'])){unset($s->rooms[$code]);return;}self::broadcast($s,$s->rooms[$code]);}
 static function disconnect(WsServer $s,int $cid):void{$c=$s->clients[$cid]??null;if(!$c)return;if($c['uid']&&($s->byUser[$c['uid']]??null)===$cid){unset($s->byUser[$c['uid']]);Queue::cancel($c['uid']);}
  if(!empty($c['room'])&&isset($s->rooms[$c['room']]))foreach($s->rooms[$c['room']]['players']as $i=>$p)if($p&&$p['cid']===$cid){$s->rooms[$c['room']]['players'][$i]['cid']=null;$s->rooms[$c['room']]['players'][$i]['disc']=microtime(true);self::broadcast($s,$s->rooms[$c['room']]);}}
 static function state(array $r,int $you):array{$ps=[];foreach($r['players']as $i=>$p)$ps[]=$p?['slot'=>$i,'uid'=>$p['uid'],'name'=>$p['name'],'avatar'=>$p['avatar'],'rating'=>$p['rating'],'tier'=>Stats::tier($p['rating']),'ready'=>$p['ready'],'connected'=>$p['cid']!==null,'loadout'=>$p['loadout']]:null;
  return['t'=>'room','code'=>$r['code'],'status'=>$r['status'],'ranked'=>$r['ranked'],'ft'=>$r['ft'],'host'=>$r['host'],'you'=>$you,'players'=>$ps,'rematch'=>$r['rematch'],'wins'=>$r['wins']];}
 static function broadcast(WsServer $s,array $r):void{foreach($r['players']as $i=>$p)if($p&&$p['cid']!==null)$s->send($p['cid'],self::state($r,$i));}
}
