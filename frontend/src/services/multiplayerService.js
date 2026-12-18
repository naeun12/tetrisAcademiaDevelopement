import{api}from'./api.js';
export const createRoom=(loadout,ft,ranked=false)=>api('/multiplayer/create-room.php',{body:{loadout,ft,ranked,private:true}});
export const joinRoom=(code,loadout)=>api('/multiplayer/join-room.php',{body:{code,loadout}});
export const leaveRoom=()=>api('/multiplayer/leave-room.php',{body:{}});
export const quickMatch=(loadout,ranked)=>api('/multiplayer/quick-match.php',{body:{loadout,ranked}});
export const cancelMatchmaking=()=>api('/multiplayer/cancel-matchmaking.php',{body:{}});
