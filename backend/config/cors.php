<?php
function cors():void{$o=$_SERVER['HTTP_ORIGIN']??'';$allowed=array_map('trim',explode(',',env('ALLOWED_ORIGINS','*')));if(in_array('*',$allowed,true))header('Access-Control-Allow-Origin: *');elseif($o&&in_array($o,$allowed,true)){header("Access-Control-Allow-Origin: $o");header('Vary: Origin');}
header('Access-Control-Allow-Headers: Content-Type, Authorization');header('Access-Control-Allow-Methods: GET, POST, OPTIONS');if(($_SERVER['REQUEST_METHOD']??'')==='OPTIONS'){http_response_code(204);exit;}}
