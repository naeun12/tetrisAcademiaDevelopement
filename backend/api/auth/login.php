<?php
require __DIR__.'/../../bootstrap.php';
must('POST');limit('login',20,300);$b=body();$r=Auth::login((string)($b['username']??''),(string)($b['password']??''));out($r,isset($r['error'])?401:200);
