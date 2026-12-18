<?php
require __DIR__.'/../../bootstrap.php';
$c=(string)($_GET['category']??'peak');out(['category'=>$c,'entries'=>Stats::leaderboard($c,'',min(100,(int)($_GET['limit']??50)))]);
