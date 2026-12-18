<?php
require __DIR__.'/../../bootstrap.php';
must('POST');$u=Auth::require();limit('room',30,60);$r=Rooms::join((int)$u['id'],(string)(body()['code']??''),loadout());out($r,isset($r['error'])?409:200);
