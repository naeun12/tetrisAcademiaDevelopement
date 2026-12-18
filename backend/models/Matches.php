<?php
final class Matches{
 const K=32;
 static function start(string $uuid,?int $roomId,bool $ranked,int $ft,array $players):int{return tx(function(PDO $d)use($uuid,$roomId,$ranked,$ft,$players){$d->prepare('INSERT INTO matches(uuid,room_id,season_id,ranked,ft) VALUES(?,?,?,?,?)')->execute([$uuid,$roomId,Stats::activeSeason(),(int)$ranked,$ft]);$mid=(int)$d->lastInsertId();
  foreach($players as $slot=>$p)$d->prepare('INSERT INTO match_players(match_id,user_id,slot,character_id,skills,ult) VALUES(?,?,?,?,?,?)')->execute([$mid,$p['uid'],$slot,$p['loadout']['ch'],json_encode($p['loadout']['skills']),$p['loadout']['ult']]);
  if($roomId)$d->prepare("UPDATE multiplayer_rooms SET status='playing' WHERE id=?")->execute([$roomId]);return $mid;});}
 /** Finish a match exactly once. $res: winner(slot 0/1), reason, players[slot]=>[score,tetris,tspins,combo,attacks,rounds]. Returns ['duplicate'=>true] if already recorded. */
 static function finish(string $uuid,array $res):array{return tx(function(PDO $d)use($uuid,$res){
  $s=$d->prepare('SELECT * FROM matches WHERE uuid=? FOR UPDATE');$s->execute([$uuid]);$m=$s->fetch();if(!$m||$m['status']!=='playing')return['duplicate'=>true];
  $q=$d->prepare('SELECT * FROM match_players WHERE match_id=? ORDER BY slot');$q->execute([$m['id']]);$mp=$q->fetchAll();if(count($mp)!==2)return['error'=>'invalid match'];
  $abandoned=($res['reason']??'')==='abandoned';$w=$abandoned?null:(int)$res['winner'];$ranked=(bool)$m['ranked'];
  $ids=[(int)$mp[0]['user_id'],(int)$mp[1]['user_id']];$ord=$ids;sort($ord);$rt=[];foreach($ord as $uid){$r=$d->prepare('SELECT rating FROM player_statistics WHERE user_id=? FOR UPDATE');$r->execute([$uid]);$rt[$uid]=(int)$r->fetchColumn();}
  $delta=[0,0];if($ranked&&!$abandoned){$ea=1/(1+pow(10,($rt[$ids[1]]-$rt[$ids[0]])/400));$dw=(int)round(self::K*(1-($w===0?$ea:1-$ea)));$delta[$w]=$dw;$delta[1-$w]=-min($dw,$rt[$ids[1-$w]]);}
  $d->prepare('UPDATE matches SET status=?,winner_id=?,end_reason=?,finished_at=NOW() WHERE id=?')->execute([$abandoned?'abandoned':'finished',$abandoned?null:$ids[$w],$res['reason']??'normal',$m['id']]);
  if($m['room_id'])$d->prepare("UPDATE multiplayer_rooms SET status='finished' WHERE id=?")->execute([$m['room_id']]);
  $out=['players'=>[]];
  foreach([0,1] as $i){$uid=$ids[$i];$st=$res['players'][$i];$after=$rt[$uid]+$delta[$i];$won=$w===$i;
   $d->prepare('UPDATE match_players SET score=?,tetris=?,tspins=?,highest_combo=?,attacks=?,rounds_won=?,result=?,rating_before=?,rating_after=? WHERE match_id=? AND user_id=?')->execute([$st['score'],$st['tetris'],$st['tspins'],$st['combo'],$st['attacks'],$st['rounds'],$abandoned?null:($won?'win':'loss'),$ranked?$rt[$uid]:null,$ranked?$after:null,$m['id'],$uid]);
   $out['players'][$i]=['user_id'=>$uid,'delta'=>$delta[$i],'rating'=>$after,'result'=>$abandoned?'none':($won?'win':'loss')];if($abandoned)continue;
   $d->prepare('UPDATE player_statistics SET matches=matches+1,wins=wins+?,losses=losses+?,high_score=GREATEST(high_score,?),highest_combo=GREATEST(highest_combo,?),tetris_clears=tetris_clears+?,tspins=tspins+?,total_attacks=total_attacks+?,abandons=abandons+? WHERE user_id=?')->execute([(int)$won,(int)!$won,$st['score'],$st['combo'],$st['tetris'],$st['tspins'],$st['attacks'],($res['reason']==='forfeit'&&!$won)?1:0,$uid]);
   $d->prepare('INSERT INTO player_character_usage(user_id,character_id,matches) VALUES(?,?,1) ON DUPLICATE KEY UPDATE matches=matches+1')->execute([$uid,$mp[$i]['character_id']]);
   if($ranked){$d->prepare('UPDATE player_statistics SET rating=?,peak_rating=GREATEST(peak_rating,?),ranked_matches=ranked_matches+1 WHERE user_id=?')->execute([$after,$after,$uid]);
    $d->prepare('INSERT INTO rating_history(user_id,match_id,season_id,delta,rating_after) VALUES(?,?,?,?,?)')->execute([$uid,$m['id'],$m['season_id'],$delta[$i],$after]);
    $d->prepare('INSERT INTO leaderboard_entries(season_id,user_id,rating,wins,losses,best_score) VALUES(?,?,?,?,?,?) ON DUPLICATE KEY UPDATE rating=VALUES(rating),wins=wins+VALUES(wins),losses=losses+VALUES(losses),best_score=GREATEST(best_score,VALUES(best_score))')->execute([$m['season_id'],$uid,$after,(int)$won,(int)!$won,$st['score']]);}}
  return $out;});}
 static function result(string $uuid):?array{$s=db()->prepare('SELECT m.uuid,m.ranked,m.ft,m.status,m.end_reason,m.winner_id,mp.user_id,u.username,mp.character_id,mp.score,mp.tetris,mp.tspins,mp.highest_combo,mp.attacks,mp.rounds_won,mp.result,mp.rating_before,mp.rating_after FROM matches m JOIN match_players mp ON mp.match_id=m.id JOIN users u ON u.id=mp.user_id WHERE m.uuid=? ORDER BY mp.slot');$s->execute([$uuid]);$r=$s->fetchAll();return $r?:null;}
 /** Matches left 'playing' by a crashed server are closed without rating changes. */
 static function recoverOrphans():void{db()->exec("UPDATE matches SET status='abandoned',end_reason='server_restart',finished_at=NOW() WHERE status='playing'");db()->exec("UPDATE multiplayer_rooms SET status='closed' WHERE status IN('waiting','ready','playing')");db()->exec('DELETE FROM matchmaking_queue');}
}
