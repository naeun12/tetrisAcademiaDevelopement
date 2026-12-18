<?php
require __DIR__.'/../../bootstrap.php';
must('POST');$u=Auth::require();Queue::cancel((int)$u['id']);out(['ok'=>true]);
