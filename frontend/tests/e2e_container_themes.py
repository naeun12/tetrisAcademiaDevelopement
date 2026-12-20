from playwright.sync_api import sync_playwright
res=[]
def chk(n,c,x=''): res.append(bool(c));print(('PASS ' if c else 'FAIL ')+n,'' if c else x)
URL='http://127.0.0.1:5175/'
js_style="""sel=>{const e=document.querySelector(sel);const c=getComputedStyle(e);return {img:c.backgroundImage,size:c.backgroundSize,pos:c.backgroundPosition,rep:c.backgroundRepeat,ov:c.overflow,rad:c.borderTopLeftRadius,color:c.color,h:e.getBoundingClientRect().height}}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1366,'height':900});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL);pg.get_by_role('button',name='Customization').click();pg.wait_for_selector('.custom-panel')
    pg.get_by_role('button',name='Containers').click();pg.wait_for_selector('.ct-grid')
    s0=pg.evaluate(js_style,'.custom-panel')
    chk('default theme: image + cover + clipped + rounded',('panel.jpg' in s0['img']) and s0['size']=='cover' and s0['ov']=='hidden' and s0['rad']=='20px',s0)
    pg.screenshot(path='/home/claude/ta_c_academy.png')
    pg.locator('.ct-swatch:has-text("Midnight Rift")').click();pg.wait_for_timeout(200)
    s1=pg.evaluate(js_style,'.custom-panel')
    chk('switching theme changes image, radius and text color without editing CSS',('nebula.jpg' in s1['img']) and s1['rad']=='22px' and s1['color']!=s0['color'],s1)
    ok=pg.evaluate("""()=>{const p=document.querySelector('.custom-panel').getBoundingClientRect();return [...document.querySelectorAll('.custom-panel *')].every(e=>{const r=e.getBoundingClientRect();return r.width===0||(r.left>=p.left-1&&r.right<=p.right+1)})}""")
    chk('all controls stay inside the container',ok)
    pg.screenshot(path='/home/claude/ta_c_midnight.png')
    # grow the container: add lots of content, the container and its image must grow together
    h0=pg.evaluate("document.querySelector('.custom-panel').getBoundingClientRect().height")
    pg.evaluate("""()=>{const d=document.querySelector('.custom-panel');for(let i=0;i<25;i++){const p=document.createElement('p');p.textContent='Extra content line '+i+' that makes the container taller.';d.appendChild(p)}}""")
    s2=pg.evaluate(js_style,'.custom-panel')
    inside=pg.evaluate("""()=>{const p=document.querySelector('.custom-panel');const r=p.getBoundingClientRect();const last=p.lastElementChild.getBoundingClientRect();return last.bottom<=r.bottom+1&&p.scrollHeight<=p.clientHeight+1}""")
    chk('container grows with content; image still covers; nothing clipped or outside',s2['h']>h0+300 and s2['size']=='cover' and 'nebula.jpg' in s2['img'] and inside,(h0,s2['h']))
    # overrides: image + overlay strength + radius
    pg.reload();pg.get_by_role('button',name='Customization').click();pg.get_by_role('button',name='Containers').click()
    chk('theme choice persisted after reload (localStorage)',pg.evaluate("getComputedStyle(document.querySelector('.custom-panel')).backgroundImage").find('nebula.jpg')>=0)
    pg.locator('.ct-swatch:has-text("Ember Forge")').click()
    pg.locator('.ct-thumb[aria-pressed]').filter(has_text='Aurora').click()
    pg.locator('.ct-controls input[type=range]').nth(0).fill('0.8');pg.locator('.ct-controls input[type=range]').nth(1).fill('4')
    s3=pg.evaluate(js_style,'.custom-panel')
    chk('image + overlay + radius overrides combine',('aurora.jpg' in s3['img']) and 'rgba' in s3['img'] and s3['rad']=='4px',s3)
    pg.get_by_role('button',name='Reset my changes').click();s4=pg.evaluate(js_style,'.custom-panel')
    chk('reset restores the theme defaults',('ember.jpg' in s4['img']) and s4['rad']=='10px',s4)
    # panels elsewhere follow the theme
    pg.locator('.ct-swatch:has-text("Frost Grid")').click();pg.get_by_role('button',name='Back').first.click();pg.get_by_role('button',name='Play').click()
    s5=pg.evaluate(js_style,'.ta-card');chk('mode cards follow the same theme',('frost.jpg' in s5['img']) and s5['size']=='cover',s5)
    pg.screenshot(path='/home/claude/ta_c_modes.png')
    chk('no page errors',not errs,errs);b.close()
print(sum(res),'of',len(res),'passed')
