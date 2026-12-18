import asyncio,json,subprocess,urllib.request,time,random,websockets
API='http://127.0.0.1:8000/api';WS='ws://127.0.0.1:8081';ok=[0,0]
def check(name,cond,extra=''):
    ok[0 if cond else 1]+=1;print(('PASS ' if cond else 'FAIL ')+name,extra if not cond else '')
def rest(path,body=None,token=None,method=None):
    req=urllib.request.Request(API+path,data=json.dumps(body).encode() if body is not None else None,method=method or ('POST' if body is not None else 'GET'),headers={'Authorization':'Bearer '+token} if token else {})
    try:
        with urllib.request.urlopen(req) as r: return r.status,json.loads(r.read())
    except urllib.error.HTTPError as e: return e.code,json.loads(e.read() or b'{}')
def sql(q): return subprocess.check_output(['mariadb','riftstack','-N','-e',q]).decode().strip()
class C:
    def __init__(s,tok): s.tok=tok;s.log=[];s.snap=None;s.evs=[]
    async def connect(s):
        s.ws=await websockets.connect(WS);s.log=[];s.task=asyncio.create_task(s.pump());await s.send(t='auth',token=s.tok)
    async def pump(s):
        try:
            async for raw in s.ws:
                m=json.loads(raw);s.log.append(m)
                if m['t']=='snap':s.snap=m;s.evs+=m['ev']
        except Exception:pass
    async def send(s,**m): await s.ws.send(json.dumps(m))
    async def until(s,fn,timeout=12):
        t=time.time()
        while time.time()-t<timeout:
            r=fn(s)
            if r:return r
            await asyncio.sleep(.05)
        return None
    def msg(s,t):
        return next((m for m in reversed(s.log) if m['t']==t),None)
LO_A={'ch':0,'skills':[1,0],'ult':'frozen'};LO_B={'ch':1,'skills':[4,5],'ult':'swap'}
async def play(c,secs):
    end=time.time()+secs;seq=int(time.time()*1000)%100000
    while time.time()-end<0 and not c.msg('result'):
        for a in random.choice([['left','hard'],['right','hard'],['hard'],['cw','left','hard']]): seq+=1;await c.send(t='in',seq=seq,a=a)
        await asyncio.sleep(.12)
async def main():
    sql("SET FOREIGN_KEY_CHECKS=0;"+''.join(f"TRUNCATE {t};" for t in 'users auth_tokens rate_limits player_profiles player_statistics player_character_usage multiplayer_rooms matches match_players rating_history leaderboard_entries matchmaking_queue'.split())+"SET FOREIGN_KEY_CHECKS=1")
    # ---- auth & validation
    toks={}
    for n in['alice','bob','carol']:
        s,r=rest('/auth/register.php',{'username':n,'password':'password1'});toks[n]=r.get('token')
    check('register 3 users',all(toks.values()))
    check('duplicate username rejected',rest('/auth/register.php',{'username':'alice','password':'password1'})[0]==422)
    check('short password rejected',rest('/auth/register.php',{'username':'dave','password':'x'})[0]==422)
    check('bad login rejected',rest('/auth/login.php',{'username':'alice','password':'nope'})[0]==401)
    check('password stored hashed',sql("select password_hash from users where username='alice'").startswith('$2y$'))
    check('profile needs auth',rest('/player/profile.php')[0]==401)
    check('empty leaderboard comes from DB',rest('/leaderboard/global.php')[1]['entries']==[])
    check('invalid loadout rejected',rest('/multiplayer/create-room.php',{'loadout':{'ch':9,'skills':[1,1],'ult':'x'}},toks['alice'])[0]==422)
    check('clients cannot submit results',rest('/multiplayer/match-result.php',{'winner':1},toks['alice'])[0]==405)
    # ---- private room, casual, FT1
    s,r=rest('/multiplayer/create-room.php',{'ranked':False,'ft':1,'private':True,'loadout':LO_A},toks['alice']);code=r['code']
    check('create room',s==201 and len(code)==6)
    check('cannot create second room',rest('/multiplayer/create-room.php',{'ft':1,'loadout':LO_A},toks['alice'])[0]==409)
    check('join unknown room fails',rest('/multiplayer/join-room.php',{'code':'ZZZZZZ','loadout':LO_B},toks['bob'])[0]==409)
    check('join room',rest('/multiplayer/join-room.php',{'code':code,'loadout':LO_B},toks['bob'])[0]==200)
    check('full room rejected',rest('/multiplayer/join-room.php',{'code':code,'loadout':LO_B},toks['carol'])[1].get('error')=='That room is full.')
    A,B=C(toks['alice']),C(toks['bob']);await A.connect();await B.connect()
    await A.until(lambda c:c.msg('authed'));await B.until(lambda c:c.msg('authed'))
    await A.send(t='join',code=code);await B.send(t='join',code=code)
    await A.until(lambda c:c.msg('room') and len([p for p in c.msg('room')['players'] if p])==2)
    await A.send(t='ready',ready=True,loadout=LO_A);await B.send(t='ready',ready=True,loadout=LO_B)
    await B.send(t='start');await asyncio.sleep(.3)
    check('only host can start',not A.msg('start'))
    await A.send(t='start');check('match starts',bool(await A.until(lambda c:c.msg('start'))) and bool(await B.until(lambda c:c.msg('start'))))
    check('countdown then playing',bool(await A.until(lambda c:c.snap and c.snap['status']=='playing',8)))
    # ---- synchronisation
    await A.send(t='in',seq=1,a='cw');await A.send(t='in',seq=1,a='cw');await A.send(t='in',seq=0,a='cw');await asyncio.sleep(.3)
    check('duplicate/outdated sequence numbers ignored',A.snap['me']['cur']['r'] in(1,) ,A.snap['me']['cur'])
    await A.send(t='in',seq=2,a='s1');await asyncio.sleep(1.6)
    a,b=A.snap,B.snap
    check('skill hit damage consistent (Heavy Boulder 22 vs Tiny -20% = 18)',a['foe']['hp']==b['me']['hp']==82,(a['foe']['hp'],b['me']['hp']))
    check('projectile cooldown synced',A.snap['me']['cd'][0]>0)
    await asyncio.sleep(.2);a,b=A.snap,B.snap
    common=[(x,y) for x in A.log if x['t']=='snap' for y in B.log if y['t']=='snap' and x['n']==y['n']]
    sync=[x['me']['b']==y['foe']['b'] and x['foe']['b']==y['me']['b'] and x['me']['cur']==y['foe']['cur'] for x,y in common[-20:]]
    check('boards and pieces identical for both players (same snapshot)',len(sync)>5 and all(sync),len(sync))
    check('my skill voice event: me for actor, foe for watcher',['me','ann','skill'] in A.evs and ['foe','ann','skill'] in B.evs)
    check('opponent character ids visible for correct voice',A.snap['foe']['ch']==1 and B.snap['foe']['ch']==0)
    check('server fight time advancing',A.snap['time']>1000)
    # ---- play to a natural finish
    await asyncio.gather(play(A,60),asyncio.sleep(0))
    res=await A.until(lambda c:c.msg('result'),30)
    check('match finished with result from server',bool(res))
    if res:
        w=res['winner'];check('winner decided by server',w in(0,1))
        check('result shows both characters/stats',res['players'][0]['ch']==0 and res['players'][1]['ch']==1 and 'tetris' in res['players'][0])
        check('casual: no rating change',res['players'][0]['delta']==0 and res['players'][1]['delta']==0)
        uuid=res['uuid'];await asyncio.sleep(.3)
        check('match row finished in MySQL',sql(f"select status from matches where uuid='{uuid}'")=='finished')
        check('stats updated for both',sql("select group_concat(matches order by user_id) from player_statistics where user_id<3")=='1,1' and sql("select sum(wins),sum(losses) from player_statistics where user_id<3").split()==['1','1'])
        lb=rest('/leaderboard/global.php?category=wins')[1]['entries']
        check('leaderboard reads real records',len(lb)==2 and lb[0]['wins']==1 and lb[0]['rank']==1,lb[:1])
        r2=subprocess.run(['php','-r',f"require 'bootstrap.php';echo json_encode(Matches::finish('{uuid}',['winner'=>0,'reason'=>'normal','players'=>[array_fill_keys(['score','tetris','tspins','combo','attacks','rounds'],999),array_fill_keys(['score','tetris','tspins','combo','attacks','rounds'],999)]]));"],capture_output=True,text=True,cwd='/home/claude/backend').stdout
        check('duplicate result submission rejected',json.loads(r2).get('duplicate') is True and sql("select max(high_score) from player_statistics")!='999')
    await A.ws.close();await B.ws.close();await asyncio.sleep(.3)
    # ---- ranked quick match (alice vs bob), forfeit by leaving
    LOQ=lambda ch:{'ch':ch,'skills':[0,1],'ult':'frozen'}
    check('enqueue ranked A',rest('/multiplayer/quick-match.php',{'ranked':True,'loadout':LOQ(2)},toks['alice'])[0]==202)
    check('cannot enter queue twice',rest('/multiplayer/quick-match.php',{'ranked':True,'loadout':LOQ(2)},toks['alice'])[0]==409)
    A,B=C(toks['alice']),C(toks['bob']);await A.connect();await B.connect()
    check('enqueue ranked B',rest('/multiplayer/quick-match.php',{'ranked':True,'loadout':LOQ(3)},toks['bob'])[0]==202)
    mA=await A.until(lambda c:c.msg('matched'),8);mB=await B.until(lambda c:c.msg('matched'),8)
    check('opponent found for both',bool(mA and mB and mA['code']==mB['code']))
    await A.send(t='join',code=mA['code']);await B.send(t='join',code=mA['code'])
    check('quick match auto-starts',bool(await A.until(lambda c:c.msg('start'),8)))
    await A.until(lambda c:c.snap and c.snap['status']=='playing',8);await asyncio.sleep(1)
    await B.send(t='leave');res=await A.until(lambda c:c.msg('result'),8)
    check('leaving = forfeit, winner is the player who stayed',bool(res) and res['reason']=='forfeit' and res['winner']==0)
    if res:
        check('ranked rating +16/-16',res['players'][0]['delta']==16 and res['players'][1]['delta']==-16,res['players'])
        await asyncio.sleep(.2)
        check('ratings saved + history rows',sql("select group_concat(rating order by user_id) from player_statistics where user_id in (1,2)") in('1016,984','984,1016') and sql("select count(*) from rating_history")=='2')
        check('abandon counter increments',sql("select abandons from player_statistics where user_id=2")=='1')
        wk=rest('/leaderboard/weekly.php')[1]['entries'];check('weekly leaderboard from rating history',len(wk)==2 and wk[0]['value']==16,wk[:1])
        check('profile shows tier and favorite character',rest('/player/profile.php?user=1')[1]['tier']=='Silver' and rest('/player/profile.php?user=1')[1]['favorite_character'] in(0,2))
    await A.ws.close();await B.ws.close();await asyncio.sleep(.3)
    # ---- reconnection and abandonment
    s,r=rest('/multiplayer/create-room.php',{'ranked':False,'ft':3,'private':True,'loadout':LO_A},toks['alice']);code=r['code'];rest('/multiplayer/join-room.php',{'code':code,'loadout':LO_B},toks['bob'])
    A,B=C(toks['alice']),C(toks['bob']);await A.connect();await B.connect();await A.send(t='join',code=code);await B.send(t='join',code=code)
    await asyncio.sleep(.4);await A.send(t='ready',ready=True);await B.send(t='ready',ready=True);await asyncio.sleep(.2);await A.send(t='start')
    await A.until(lambda c:c.snap and c.snap['status']=='playing',8);await B.ws.close()
    g=await A.until(lambda c:c.snap and c.snap.get('grace') is not None,3);check('opponent disconnected state shown with grace timer',bool(g))
    B=C(toks['bob']);await B.connect();ok2=await B.until(lambda c:c.msg('resume') and c.snap and c.snap['status']=='playing',5)
    check('reconnect resumes the same match',bool(ok2) and B.snap['foe']['ch']==0)
    await asyncio.sleep(.3);check('grace cleared after reconnect',A.snap.get('grace') is None)
    await B.ws.close();res=await A.until(lambda c:c.msg('result'),12)
    check('no return within grace = forfeit loss',bool(res) and res['reason']=='forfeit' and res['winner']==0)
    await A.ws.close()
    # ---- security
    for i in range(25): st=rest('/auth/login.php',{'username':'alice','password':'bad'})[0]
    check('login rate limited',st==429)
    check('SQL injection attempt harmless',rest('/auth/login.php',{'username':"alice' OR '1'='1",'password':'x'})[0] in(401,429))
    print(f"\n{ok[0]} passed, {ok[1]} failed")
asyncio.run(main())
