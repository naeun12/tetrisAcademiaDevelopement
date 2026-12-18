<?php
require __DIR__.'/../../bootstrap.php';
must('POST');$u=Auth::require();limit('queue',30,60);$r=Queue::enqueue((int)$u['id'],!empty(body()['ranked']),loadout());out($r,isset($r['error'])?409:202);
