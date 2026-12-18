<?php
require __DIR__.'/../../bootstrap.php';
must('POST');Auth::require();out(['error'=>'Rematches are requested over the WebSocket connection (message type rematch).'],410);
