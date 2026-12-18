<?php
final class Stats{
 const TIERS=[[1900,'Grandmaster'],[1700,'Master'],[1500,'Diamond'],[1300,'Platinum'],[1100,'Gold'],[900,'Silver'],[0,'Bronze']];
 static function tier(int $r):string{foreach(self::TIERS as[$min,$n])if($r>=$min)return $n;return'Bronze';}
 static function activeSeason():int{return(int)db()->query('SELECT id FROM seasons WHERE is_active=1 ORDER BY id DESC LIMIT 1')->fetchColumn();}
 const COLS="u.id user_id,u.username,p.avatar,s.matches,s.wins,s.losses,s.high_score,s.highest_combo,s.tetris_clears,s.tspins,s.rating,s.peak_rating,ROUND(100*s.wins/GREATEST(s.matches,1),1) win_rate,(SELECT character_id FROM player_character_usage c WHERE c.user_id=u.id ORDER BY matches DESC,character_id LIMIT 1) favorite_character";
 static function profile(int $id):?array{$s=db()->prepare('SELECT '.self::COLS.',s.total_attacks,s.ranked_matches,s.abandons FROM users u JOIN player_profiles p ON p.user_id=u.id JOIN player_statistics s ON s.user_id=u.id WHERE u.id=?');$s->execute([$id]);$r=$s->fetch();if(!$r)return null;$r['tier']=self::tier((int)$r['rating']);return $r;}
 static function ratingHistory(int $id,int $n=30):array{$s=db()->prepare('SELECT match_id,delta,rating_after,created_at FROM rating_history WHERE user_id=? ORDER BY id DESC LIMIT '.(int)$n);$s->execute([$id]);return $s->fetchAll();}
 /** Categories: rating (global), peak (all-time), points (weekly/monthly), score, wins, winrate, combo, tetris. All rows come from the database. */
 static function leaderboard(string $cat,string $period='',int $limit=50,int $offset=0):array{
  $from='FROM users u JOIN player_profiles p ON p.user_id=u.id JOIN player_statistics s ON s.user_id=u.id';$where='s.matches>0';$sel=self::COLS;$args=[];
  switch($cat){case'rating':$o='s.rating DESC';$v='s.rating';break;case'peak':$o='s.peak_rating DESC';$v='s.peak_rating';break;case'score':$o='s.high_score DESC';$v='s.high_score';break;case'wins':$o='s.wins DESC';$v='s.wins';break;
   case'winrate':$where.=' AND s.matches>=5';$o='win_rate DESC,s.matches DESC';$v='win_rate';break;case'combo':$o='s.highest_combo DESC';$v='s.highest_combo';break;case'tetris':$o='s.tetris_clears DESC';$v='s.tetris_clears';break;
   case'points':$days=$period==='weekly'?7:30;$from.=' JOIN rating_history h ON h.user_id=u.id';$where='h.created_at>=NOW()-INTERVAL '.$days.' DAY';$o='value DESC,s.rating DESC';$v='SUM(h.delta)';break;
   default:return[];}
  $grp=$cat==='points'?' GROUP BY u.id':'';$q=db()->prepare("SELECT $sel,$v value $from WHERE $where$grp ORDER BY $o,u.id LIMIT ".(int)$limit.' OFFSET '.(int)$offset);$q->execute($args);$rows=$q->fetchAll();
  foreach($rows as $i=>&$r){$r['value']=$r['value']+0;$r['rank']=$offset+$i+1;$r['tier']=self::tier((int)$r['rating']);}return $rows;}
}
