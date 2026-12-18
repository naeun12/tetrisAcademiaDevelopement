<?php
require __DIR__.'/../../bootstrap.php';
$u=isset($_GET['user'])?['id'=>(int)$_GET['user']]:Auth::require();out(['statistics'=>Stats::profile((int)$u['id']),'history'=>Stats::ratingHistory((int)$u['id'])]);
