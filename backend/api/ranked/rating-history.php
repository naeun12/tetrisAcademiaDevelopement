<?php
require __DIR__.'/../../bootstrap.php';
$u=Auth::require();out(['history'=>Stats::ratingHistory((int)$u['id'],100)]);
