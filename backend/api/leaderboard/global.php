<?php
require __DIR__.'/../../bootstrap.php';
$c=(string)($_GET["category"]??"rating");out(["category"=>$c,"entries"=>Stats::leaderboard($c,'',min(100,(int)($_GET["limit"]??50)),max(0,(int)($_GET["offset"]??0)))]);
