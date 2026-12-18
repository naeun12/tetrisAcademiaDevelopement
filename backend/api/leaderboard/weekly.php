<?php
require __DIR__.'/../../bootstrap.php';
$c='points';out(['category'=>$c,'entries'=>Stats::leaderboard($c,'weekly',min(100,(int)($_GET['limit']??50)))]);
