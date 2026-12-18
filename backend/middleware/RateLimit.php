<?php
final class RateLimit{
 /** Allow at most $max hits per $win seconds for $key (stored in MySQL so it works across PHP processes). */
 static function check(string $key,int $max,int $win):bool{$s=db()->prepare('INSERT INTO rate_limits(rkey,window_start,hits) VALUES(?,NOW(),1) ON DUPLICATE KEY UPDATE hits=IF(window_start<NOW()-INTERVAL ? SECOND,1,hits+1),window_start=IF(window_start<NOW()-INTERVAL ? SECOND,NOW(),window_start)');$s->execute([$key,$win,$win]);$q=db()->prepare('SELECT hits FROM rate_limits WHERE rkey=?');$q->execute([$key]);return (int)$q->fetchColumn()<=$max;}
}
