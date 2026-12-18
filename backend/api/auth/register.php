<?php
require __DIR__.'/../../bootstrap.php';
must('POST');limit('register',10,3600);$b=body();$r=Auth::register((string)($b['username']??''),(string)($b['password']??''),(string)($b['avatar']??'🙂'));out($r,isset($r['error'])?422:201);
