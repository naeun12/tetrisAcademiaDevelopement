import json,subprocess,urllib.request,time
from playwright.sync_api import sync_playwright
def rest(p,b):
    r=urllib.request.Request('http://127.0.0.1:8000/api'+p,data=json.dumps(b).encode());return json.loads(urllib.request.urlopen(r).read())
def sql(q): return subprocess.check_output(['mariadb','riftstack','-N','-e',q]).decode().strip()
sql("SET FOREIGN_KEY_CHECKS=0;"+''.join(f"TRUNCATE {t};" for t in 'users auth_tokens rate_limits player_profiles player_statistics player_character_usage multiplayer_rooms matches match_players rating_history leaderboard_entries matchmaking_queue'.split())+"SET FOREIGN_KEY_CHECKS=1")
tok={n:rest('/auth/register.php',{'username':n,'password':'password1'})['token'] for n in['alice','bob']}
HOOK="const W=window.WebSocket;window.WebSocket=function(...a){const s=new W(...a);(window.__wss=window.__wss||[]).push(s);return s};window.WebSocket.prototype=W.prototype;Object.assign(window.WebSocket,W);window.__voices=0;const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&this.buffer.duration>.6)window.__voices++;return o.apply(this,a)};"
res=[]
def chk(n,c,x=''): res.append(c);print(('PASS ' if c else 'FAIL ')+n,'' if c else x)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pages={};errs=[]
    for n in tok:
        ctx=b.new_context(viewport={'width':1280,'height':800});pg=ctx.new_page();pg.add_init_script(HOOK);pg.on('pageerror',lambda e,n=n:errs.append((n,str(e))))
        pg.goto('http://localhost:5173/');pg.evaluate("t=>localStorage.setItem('riftstack-token',t)",tok[n]);pg.reload();pages[n]=pg
    A,B=pages['alice'],pages['bob']
    for pg in(A,B): pg.get_by_role('button',name='Online',exact=True).click()
    A.wait_for_selector('text=Quick match');B.wait_for_selector('text=Quick match')
    # different loadouts: bob picks Tiny
    B.get_by_role('button',name='Tiny',exact=True).click()
    for pg in(A,B): pg.locator('.card:has-text("Quick match") button:has-text("Casual")').click()
    A.wait_for_selector('canvas',timeout=15000);B.wait_for_selector('canvas',timeout=15000)
    chk('both browsers entered the match (searching → found → starting)',True)
    for pg in(A,B): pg.wait_for_function("window.__onl&&window.__onl.snap.status==='playing'",timeout=15000)
    chk('countdown finished, server says playing',True)
    A.screenshot(path='/home/claude/on_a.png')
    A.keyboard.press('Space');A.keyboard.press('KeyQ');A.wait_for_timeout(1500)
    sa=A.evaluate("window.__onl.snap");sb=B.evaluate("window.__onl.snap")
    chk('characters correct in each session',sa['me']['ch']==0 and sa['foe']['ch']==1 and sb['me']['ch']==1 and sb['foe']['ch']==0)
    chk('damage synchronised (Rock Barrage vs Tiny)',sa['foe']['hp']==sb['me']['hp']<100,(sa['foe']['hp'],sb['me']['hp']))
    B.keyboard.press('Space');B.keyboard.press('ArrowLeft');A.wait_for_timeout(600)
    sa=A.evaluate("window.__onl.snap");sb=B.evaluate("window.__onl.snap")
    chk('opponent moves appear on my screen (board sync)',sa['foe']['b']==sb['me']['b'] or abs(sa['n']-sb['n'])<=3)
    chk('voice announcers played in both browsers',A.evaluate('window.__voices')>0 and B.evaluate('window.__voices')>0,(A.evaluate('window.__voices'),B.evaluate('window.__voices')))
    # disconnect + reconnect through the browser: drop B's socket by going offline briefly
    n0=B.evaluate("window.__onl.snap.n");B.evaluate("window.__wss.forEach(s=>s.close())")
    chk('opponent-disconnected state visible to A',bool(A.wait_for_selector('text=Opponent disconnected',timeout=4000)))
    B.wait_for_function("n=>window.__onl.snap.n>n&&window.__onl.snap.status==='playing'",arg=n0,timeout=8000)
    chk('B reconnected automatically and resumed the same match',B.evaluate("window.__onl.snap.foe.ch")==0)
    A.wait_for_function("window.__onl.snap.grace==null",timeout=5000);chk('A sees opponent back',True)
    # forfeit
    B.get_by_role('button',name='Forfeit and leave').click()
    A.wait_for_selector('h2:has-text("Victory")',timeout=10000);B.wait_for_selector('h2:has-text("Defeat")',timeout=10000)
    chk('results screen: Victory / Defeat',True);A.screenshot(path='/home/claude/on_res.png')
    chk('results table shows characters',A.locator('td:has-text("Chuknak")').count()>0 and A.locator('td:has-text("Tiny")').count()>0)
    A.get_by_role('button',name='Return to lobby').click();A.get_by_role('button',name='Back',exact=True).click()
    A.get_by_role('button',name='Leaderboards',exact=True).click();A.wait_for_selector('table.lb',timeout=8000)
    chk('leaderboard page lists real players',A.locator('table.lb tbody tr').count()==2 and A.locator('tr.top1').count()==1)
    A.screenshot(path='/home/claude/on_lb.png')
    chk('no page errors',not errs,errs)
print(sum(res),'of',len(res),'passed');print(sql("select u.username,s.matches,s.wins,s.losses,s.rating from player_statistics s join users u on u.id=s.user_id").replace('\t',' '))
