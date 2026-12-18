<?php
final class GameHandler{
 const ACTIONS=['left','right','soft','hard','cw','ccw','r180','hold','s1','s2','ult','surge','block'];
 static function uuid():string{$b=random_bytes(16);$b[6]=chr((ord($b[6])&15)|64);$b[8]=chr((ord($b[8])&63)|128);return vsprintf('%s%s-%s-%s-%s-%s%s%s',str_split(bin2hex($b),4));}
 static function begin(WsServer $s,array &$r):void{$los=[$r['players'][0]['loadout'],$r['players'][1]['loadout']];$r['uuid']=self::uuid();
  Matches::start($r['uuid'],$r['roomId'],$r['ranked'],$r['ft'],[['uid'=>$r['players'][0]['uid'],'loadout'=>$los[0]],['uid'=>$r['players'][1]['uid'],'loadout'=>$los[1]]]);
  $r['sim']=new Sim($los,random_int(1,2147483646));$r['wins']=[0,0];$r['prior']=0;$r['rematch']=[false,false];$r['status']='countdown';$r['until']=microtime(true)+3;$r['scored']=false;$r['seq']=[0,0];
  foreach($r['players']as $i=>$p)if($p['cid']!==null)$s->send($p['cid'],['t'=>'start','you'=>$i,'uuid'=>$r['uuid'],'ft'=>$r['ft'],'ranked'=>$r['ranked'],'players'=>RoomHandler::state($r,$i)['players']]);RoomHandler::broadcast($s,$r);}
 static function input(WsServer $s,int $cid,array $m):void{[$r,$i]=RoomHandler::mine($s,$cid);if(!$r||$r['status']!=='playing')return;$c=&$s->clients[$cid];$now=time();if(($c['rw']??0)!==$now){$c['rw']=$now;$c['rn']=0;}if(++$c['rn']>240)return;
  $seq=(int)($m['seq']??0);$a=(string)($m['a']??'');if($seq<=$s->rooms[$r['code']]['seq'][$i]||!in_array($a,self::ACTIONS,true))return;$s->rooms[$r['code']]['seq'][$i]=$seq;$s->rooms[$r['code']]['sim']->input($i,$a);}
 static function tick(WsServer $s,array &$r,float $dt,float $now):void{
  foreach($r['players']as $i=>$p)if($p&&$p['disc']!==null&&in_array($r['status'],['playing','countdown','intermission'],true)&&$now-$p['disc']>(float)env('RECONNECT_GRACE','15')){
   $o=$r['players'][1-$i];if($o&&$o['disc']!==null&&$now-$o['disc']>(float)env('RECONNECT_GRACE','15'))self::finish($s,$r,0,'abandoned');else self::finish($s,$r,1-$i,'forfeit');return;}
  if($r['status']==='countdown'&&$now>=$r['until'])$r['status']='playing';
  if($r['status']==='intermission'&&$now>=$r['until']){$r['sim']->newRound(random_int(1,2147483646));$r['scored']=false;$r['status']='playing';}
  if($r['status']==='playing'){$sim=$r['sim'];$sim->tick($dt);if($sim->over!==null&&!$r['scored']){$r['scored']=true;$sim->roundEnd();$r['prior']+=$sim->t;$w=$sim->over;$r['wins'][$w]++;
    if($r['wins'][$w]>=$r['ft']){self::finish($s,$r,$w,'normal');}else{$r['status']='intermission';$r['until']=$now+2.5;foreach($r['players']as $i=>$p)if($p&&$p['cid']!==null)$s->send($p['cid'],['t'=>'round_end','winner'=>$w,'you'=>$i,'wins'=>$r['wins']]);}}}
  if(in_array($r['status'],['playing','countdown','intermission'],true)&&$now-$r['last']>=.05){$r['last']=$now;self::snapshot($s,$r,$now);}}
 static function snapshot(WsServer $s,array &$r,float $now):void{$sim=$r['sim'];$r['n']++;$pub=[$sim->pub(0),$sim->pub(1)];$evs=$sim->ev;$sim->ev=[];
  foreach($r['players']as $v=>$p){if(!$p||$p['cid']===null)continue;$o=1-$v;$opp=$r['players'][$o];$grace=($opp&&$opp['disc']!==null)?max(0,(float)env('RECONNECT_GRACE','15')-($now-$opp['disc'])):null;
   $s->send($p['cid'],['t'=>'snap','n'=>$r['n'],'ts'=>(int)($now*1000),'status'=>$r['status'],'cd'=>max(0,(int)ceil($r['until']-$now)),'round'=>array_sum($r['wins'])+1,'ft'=>$r['ft'],'wins'=>[$r['wins'][$v],$r['wins'][$o]],'time'=>(int)($r['prior']+$sim->t),'rt'=>(int)$sim->t,
    'me'=>$pub[$v],'foe'=>$pub[$o],'pr'=>array_map(fn($q)=>['id'=>$q['id'],'mine'=>$q['from']===$v,'size'=>$q['size'],'dur'=>$q['dur'],'age'=>(int)$q['age'],'surge'=>$q['surge']>0],$sim->pr),
    'ev'=>array_map(fn($e)=>array_merge([$e[0]===$v?'me':'foe'],array_slice($e,1)),$evs),'grace'=>$grace]);}}
 /** Decide and record the match result exactly once, then tell both players. */
 static function finish(WsServer $s,array &$r,int $winner,string $reason):void{if(!in_array($r['status'],['playing','countdown','intermission'],true))return;$sim=$r['sim'];if($r['status']==='playing'&&!$r['scored']){$sim->roundEnd();$r['scored']=true;}
  $r['status']='finished';$pl=[];foreach([0,1]as $i){$t=$sim->tot[$i];$pl[$i]=['score'=>$t['score'],'tetris'=>$t['tetris'],'tspins'=>$t['tspins'],'combo'=>$t['combo'],'attacks'=>$t['attacks'],'rounds'=>$r['wins'][$i]];}
  try{$res=Matches::finish($r['uuid'],['winner'=>$winner,'reason'=>$reason,'players'=>$pl]);}catch(Throwable $e){error_log($e);db(true);$res=['error'=>'save failed'];}
  if(isset($res['duplicate'])||isset($res['error']))return;if($reason==='forfeit'&&!($r['players'][1-$winner]['disc']??null)){}
  $msg=['t'=>'result','uuid'=>$r['uuid'],'reason'=>$reason,'winner'=>$reason==='abandoned'?null:$winner,'ranked'=>$r['ranked'],'players'=>[]];
  foreach([0,1]as $i){$p=$r['players'][$i];$msg['players'][$i]=array_merge(['name'=>$p['name'],'avatar'=>$p['avatar'],'ch'=>$p['loadout']['ch']],$pl[$i],['delta'=>$res['players'][$i]['delta'],'rating'=>$res['players'][$i]['rating'],'result'=>$res['players'][$i]['result']]);}
  foreach($r['players']as $i=>$p)if($p&&$p['cid']!==null)$s->send($p['cid'],$msg+['you'=>$i]);RoomHandler::broadcast($s,$r);}
 static function rematch(WsServer $s,int $cid):void{[$r,$i]=RoomHandler::mine($s,$cid);if(!$r||$r['status']!=='finished')return;$code=$r['code'];$s->rooms[$code]['rematch'][$i]=true;
  if($s->rooms[$code]['rematch'][0]&&$s->rooms[$code]['rematch'][1]&&RoomHandler::ready2($s->rooms[$code]))self::begin($s,$s->rooms[$code]);else RoomHandler::broadcast($s,$s->rooms[$code]);}
}
