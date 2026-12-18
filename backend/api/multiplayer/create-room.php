<?php
require __DIR__.'/../../bootstrap.php';
must('POST');$u=Auth::require();limit('room',30,60);$b=body();$r=Rooms::create((int)$u['id'],!empty($b['ranked']),(int)($b['ft']??3),!isset($b['private'])||!empty($b['private']),loadout());out($r,isset($r['error'])?409:201);
