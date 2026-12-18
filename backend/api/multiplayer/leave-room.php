<?php
require __DIR__.'/../../bootstrap.php';
must('POST');$u=Auth::require();$r=Rooms::leave((int)$u['id']);out($r,isset($r['error'])?409:200);
