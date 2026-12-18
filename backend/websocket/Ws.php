<?php
/** Minimal RFC 6455 framing so the server runs on plain PHP with no Composer packages. */
final class Ws{
 static function handshake(string $req,array $allowed):?string{if(!preg_match('/Sec-WebSocket-Key:\s*(\S+)/i',$req,$m))return null;
  if(!in_array('*',$allowed,true)&&preg_match('/Origin:\s*(\S+)/i',$req,$o)&&!in_array($o[1],$allowed,true))return null;
  return "HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ".base64_encode(sha1($m[1].'258EAFA5-E914-47DA-95CA-C5AB0DC85B11',true))."\r\n\r\n";}
 static function encode(string $p,int $op=1):string{$l=strlen($p);$h=chr(0x80|$op);if($l<126)$h.=chr($l);elseif($l<65536)$h.=chr(126).pack('n',$l);else $h.=chr(127).pack('J',$l);return $h.$p;}
 /** @return array{0:array,1:string,2:bool} frames [[opcode,payload]], leftover buffer, protocol-ok */
 static function decode(string $b):array{$f=[];while(strlen($b)>=2){$o=ord($b[0])&15;$m=ord($b[1])&128;$l=ord($b[1])&127;$i=2;
  if($l==126){if(strlen($b)<4)break;$l=unpack('n',substr($b,2,2))[1];$i=4;}elseif($l==127){if(strlen($b)<10)break;$l=unpack('J',substr($b,2,8))[1];$i=10;}
  if($l>16384||!$m)return[$f,'',false];if(strlen($b)<$i+4+$l)break;$mk=substr($b,$i,4);$p=substr($b,$i+4,$l);for($k=0;$k<$l;$k++)$p[$k]=$p[$k]^$mk[$k%4];$f[]=[$o,$p];$b=substr($b,$i+4+$l);}return[$f,$b,true];}
}
