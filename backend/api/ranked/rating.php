<?php
require __DIR__.'/../../bootstrap.php';
$u=Auth::require();$p=Stats::profile((int)$u['id']);out(['rating'=>$p['rating'],'tier'=>$p['tier'],'peak'=>$p['peak_rating'],'ranked_matches'=>$p['ranked_matches']]);
