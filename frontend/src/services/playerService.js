import{api}from'./api.js';
export const me=()=>api('/player/profile.php');
export const profile=id=>api('/player/profile.php?user='+id,{auth:false});
export const statistics=()=>api('/player/statistics.php');
export const setAvatar=avatar=>api('/player/profile.php',{body:{avatar}});
