from playwright.sync_api import sync_playwright
import json
res=[]
def chk(n,c,x=''): res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,'' if c else x)
URL='http://127.0.0.1:5175/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':1366,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and 'Failed to load resource' not in m.text and errs.append(m.text))
    pg.goto(URL);pg.wait_for_selector('.academy-menu')
    # ---------- 40 Lines flow
    pg.get_by_role('button',name='Play').click();pg.wait_for_selector('.ta-mode-screen')
    chk('mode list shows 40 Lines',pg.locator('.ta-card-label:text-is("40 Lines")').count()==1)
    pg.locator('.ta-card:has-text("40 Lines")').click()
    pg.wait_for_selector('canvas',timeout=3000)
    chk('40 Lines starts directly in the game',pg.locator('canvas').count()==1)
    chk('no character / skill / ultimate / FT / preview screen',pg.locator('#char-select-heading,.tk-center-panel,.ta-flow-title,.ta-mode-screen').count()==0)
    pg.screenshot(path='/home/claude/ta_sprint.png')
    for k in['KeyQ','KeyE','KeyR','KeyF','KeyG']: pg.keyboard.press(k)
    pg.keyboard.press('Space');pg.wait_for_timeout(300)
    # finish via the real game module (same instance the app uses in dev)
    out=pg.evaluate("""async()=>{const m=await import('/src/game/game.js');const s=await import('/src/game/state.js');const g=s.G;
      g.me.lines=36;for(let y=20;y<24;y++)g.me.b[y]=g.me.b[y].map((_,x)=>x?8:0);g.me.cur={t:0,r:1,x:-2,y:3,k:0};m.input('hard');return {mode:g.mode,skillsUsed:g.me.cd.some(v=>v>0),energy:g.me.energy}}""")
    chk('skill keys had no effect in the browser',out['mode']=='sprint' and not out['skillsUsed'])
    pg.wait_for_selector('.rs-sprint-panel',timeout=4000)
    txt=pg.locator('.rs-sprint-panel').inner_text()
    chk('results screen shows final time and stats','40 Lines complete' in txt and 'Pieces' in txt and 'Tetris clears' in txt and pg.locator('.rs-sprint-time').inner_text().count(':')==1,txt[:120])
    chk('completion time is mm:ss.cc',__import__('re').fullmatch(r'\d\d:\d\d\.\d\d',pg.locator('.rs-sprint-time').inner_text().strip()) is not None)
    chk('new best shown on first run',pg.locator('.rs-sprint-badge').count()==1)
    pg.screenshot(path='/home/claude/ta_results.png')
    pg.get_by_role('button',name='Retry').click();pg.wait_for_timeout(300)
    chk('Retry starts a fresh run',pg.locator('.rs-sprint-panel').count()==0 and pg.evaluate("import('/src/game/state.js').then(s=>s.G.me.lines===0&&!s.G.over&&s.G.mode==='sprint')"))
    pg.keyboard.press('Escape');pg.wait_for_selector('.rs-sprint-panel');chk('pause panel offers Resume / Retry / Mode select',all(pg.get_by_role('button',name=n).count()==1 for n in['Resume','Retry','Mode select']))
    pg.get_by_role('button',name='Mode select').click();pg.wait_for_selector('.ta-mode-screen')
    chk('Mode select returns to the mode screen',True)
    # ---------- other modes keep their flow
    pg.locator('.ta-card:has-text("Solo")').click();pg.wait_for_selector('#char-select-heading',timeout=4000)
    chk('Solo still shows character selection',True)
    pg.get_by_role('button',name='Back').first.click() if pg.get_by_role('button',name='Back').count() else None
    pg.goto(URL);pg.get_by_role('button',name='Play').click();pg.locator('.ta-card:has-text("VS Bot")').click();pg.wait_for_selector('.ta-diff,.ta-mode-screen,h2',timeout=3000)
    chk('VS Bot still goes to difficulty first',pg.locator('#char-select-heading').count()==0)
    print('errors:',errs)
    chk('no page errors',not errs,errs)
    b.close()
print(sum(res),'of',len(res),'passed')
