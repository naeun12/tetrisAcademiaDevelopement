<?php
require __DIR__.'/../../bootstrap.php';
must('POST');Auth::logout(Auth::bearer());out(['ok'=>true]);
