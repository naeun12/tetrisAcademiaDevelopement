import{api,tokenStore}from'./api.js';
export const register=async(username,password,avatar)=>{const r=await api('/auth/register.php',{body:{username,password,avatar},auth:false});tokenStore.set(r.token);return r.user};
export const login=async(username,password)=>{const r=await api('/auth/login.php',{body:{username,password},auth:false});tokenStore.set(r.token);return r.user};
export const logout=async()=>{try{await api('/auth/logout.php',{body:{}})}catch{}tokenStore.clear()};
