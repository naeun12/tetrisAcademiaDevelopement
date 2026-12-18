<?php
// Minimal .env loader (no Composer needed). Real environment variables win.
function env(string $k,?string $d=null):?string{static $f;if($f===null){$f=[];$p=__DIR__.'/../.env';if(is_file($p))foreach(file($p,FILE_IGNORE_NEW_LINES|FILE_SKIP_EMPTY_LINES)as $l){if($l[0]!=='#'&&str_contains($l,'=')){[$a,$b]=explode('=',$l,2);$f[trim($a)]=trim($b);}}}$v=getenv($k);return $v!==false?$v:($f[$k]??$d);}
