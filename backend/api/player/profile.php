<?php
require __DIR__.'/../../bootstrap.php';
if($_SERVER['REQUEST_METHOD']==='POST'){$u=Auth::require();$a=mb_substr((string)(body()['avatar']??''),0,2);if($a==='')out(['error'=>'Avatar required.'],422);db()->prepare('UPDATE player_profiles SET avatar=? WHERE user_id=?')->execute([$a,$u['id']]);}else $u=isset($_GET['user'])?['id'=>(int)$_GET['user']]:Auth::require();$p=Stats::profile((int)$u['id']);$p?out($p):out(['error'=>'Player not found.'],404);
