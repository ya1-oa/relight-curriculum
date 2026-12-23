import json
from playwright.sync_api import sync_playwright
import sys
# A full pass re-renders the exercise, which clears its status line, so read the saved 'done' flag instead.
S=json.load(open(sys.argv[1]))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2);er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('http://localhost:8123/index.html#res-D0');pg.wait_for_timeout(1500)
    print('deep',pg.is_visible('#respage'),pg.inner_text('#respage h2'),pg.evaluate('document.documentElement.scrollWidth'))
    for mid in sys.argv[2].split(','):
        pg.evaluate(f"RB.go('res-{mid}')");pg.wait_for_timeout(300)
        for ex,code in S.items():
            if not ex.startswith(mid):continue
            # stub first
            sec=pg.locator(f'#ex-{ex}');sec.locator('button:text-is("Run the checks")').click();pg.wait_for_function(f"document.querySelector('#ex-{ex} [role=status]').textContent.includes('of')||document.querySelector('#ex-{ex} .checks li')",timeout=20000);stub=sec.locator('[role=status]').first.inner_text()
            sec.locator('textarea').first.fill(code);pg.locator(f'#ex-{ex} button:text-is("Run the checks")').click();pg.wait_for_timeout(200);pg.wait_for_function(f"!document.querySelector('#ex-{ex} button.go').disabled",timeout=20000)
            sec=pg.locator(f'#ex-{ex}');done=pg.evaluate(f"!!(JSON.parse(localStorage.getItem('relight-res')||'{{}}').done||{{}})['{ex}:0']");print(ex,'stub:',stub,'| solved:','PASS' if done else 'NOT DONE',[t for t in sec.locator('.checks li.no').all_inner_texts()])
    pg.evaluate("RB.go('res-"+sys.argv[2].split(',')[-1]+"')");pg.wait_for_timeout(300);pg.locator('#respage').screenshot(path='/tmp/res/last.png')
    pg.evaluate("location.hash='residency'");pg.wait_for_timeout(300);print(pg.inner_text('#resstat'));pg.locator('#resv').screenshot(path='/tmp/res/list.png')
    for v in('lamp','case-3','cpp-47','workshop','residency','res-D0','defence'):pg.evaluate(f"location.hash='{v}'");pg.wait_for_timeout(200);print(v,pg.is_visible('#resv'),pg.is_visible('#cppv'),end=' | ')
    print(er)
