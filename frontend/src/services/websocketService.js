import{WS_URL}from'./api.js';
/** One authenticated WebSocket with automatic reconnection. Messages: see backend/websocket/handlers. */
class Socket{
 constructor(){this.h=new Set();this.status='closed';this.manual=false;this.tries=0;this.lastN=0}
 on(fn){this.h.add(fn);return()=>this.h.delete(fn)}
 emit(m){this.h.forEach(f=>f(m))}
 setStatus(s){this.status=s;this.emit({t:'_status',status:s})}
 connect(token){this.token=token;this.manual=false;this.tries=0;this.open()}
 open(){clearTimeout(this.timer);this.setStatus(this.tries?'reconnecting':'connecting');const ws=this.ws=new WebSocket(WS_URL);
  ws.onopen=()=>{this.tries=0;ws.send(JSON.stringify({t:'auth',token:this.token}));clearInterval(this.ping);this.ping=setInterval(()=>this.send({t:'ping',ts:Date.now()}),10000)};
  ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(m.t==='authed')this.setStatus('open');if(m.t==='start'||m.t==='resume')this.lastN=0;if(m.t==='snap'){if(m.n<=this.lastN)return;this.lastN=m.n}this.emit(m)};
  ws.onclose=()=>{if(ws!==this.ws)return;clearInterval(this.ping);if(this.manual)return this.setStatus('closed');this.tries++;if(this.tries>8)return this.setStatus('lost');this.setStatus('reconnecting');this.timer=setTimeout(()=>this.open(),Math.min(4000,500*this.tries))};ws.onerror=()=>{}}
 send(m){if(this.ws&&this.ws.readyState===1){this.ws.send(JSON.stringify(m));return true}return false}
 retry(){this.tries=0;this.open()}
 close(){this.manual=true;clearTimeout(this.timer);clearInterval(this.ping);this.ws?.close()}
}
export const socket=new Socket();
