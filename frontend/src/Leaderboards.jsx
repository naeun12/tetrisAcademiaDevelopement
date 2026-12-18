import React,{useEffect,useState}from'react';
import{BOARDS,load}from'./services/leaderboardService.js';
import{CH}from'./characters.js';
export const TIER_COLOR={Bronze:'#cd7f32',Silver:'#c0c8d4',Gold:'#ffd24a',Platinum:'#5de4d0',Diamond:'#6cb8ff',Master:'#c07cff',Grandmaster:'#ff5d73'};
export const Tier=({t})=><span className="tier" style={{'--t':TIER_COLOR[t]}}>{t}</span>;
export default function Leaderboards({onBack}){
 const[i,setI]=useState(0),[rows,setRows]=useState(null),[err,setErr]=useState('');
 useEffect(()=>{setRows(null);setErr('');load(BOARDS[i][1]).then(setRows).catch(e=>setErr(e.message))},[i]);
 return<><h2>Leaderboards</h2><div className="row" role="tablist">{BOARDS.map((b,k)=><button key={b[0]} role="tab" aria-selected={k==i} className={k==i?'on':''} onClick={()=>setI(k)}>{b[0]}</button>)}</div>
 {err&&<p className="banner bad">{err}</p>}{rows&&!rows.length&&<p>No ranked results yet. Play a match to appear here.</p>}{!rows&&!err&&<p>Loading…</p>}
 {rows&&rows.length>0&&<div className="scroll"><table className="lb"><thead><tr><th>#</th><th>Player</th><th>Character</th><th>{BOARDS[i][2]}</th><th>W</th><th>L</th><th>Win %</th><th>Best score</th><th>Rating</th></tr></thead><tbody>
 {rows.map(r=><tr key={r.user_id} className={r.rank<=3?'top top'+r.rank:''}><td>{r.rank<=3?['🥇','🥈','🥉'][r.rank-1]:r.rank}</td><td><span className="mini-av">{r.avatar}</span> {r.username}</td><td>{r.favorite_character==null?'-':CH[r.favorite_character].n}</td><td><b>{r.value}</b></td><td>{r.wins}</td><td>{r.losses}</td><td>{r.win_rate}</td><td>{r.high_score}</td><td>{r.rating} <Tier t={r.tier}/></td></tr>)}</tbody></table></div>}
 <div className="row"><button onClick={onBack}>Back</button></div></>}
