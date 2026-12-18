<?php
require __DIR__.'/../../bootstrap.php';
if($_SERVER['REQUEST_METHOD']!=='GET')out(['error'=>'Results are decided by the game server. Clients cannot submit them.'],405);$r=Matches::result((string)($_GET['id']??''));$r?out(['players'=>$r]):out(['error'=>'Match not found.'],404);
