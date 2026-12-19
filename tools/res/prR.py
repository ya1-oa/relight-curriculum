import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':390,'height':844});er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('http://localhost:8123/index.html#res-R1');pg.wait_for_timeout(1500)
    sec=pg.locator('#ex-R1-1');J=json.load(open('/tmp/rs/pred/r1.json'))
    for i,(c,a) in enumerate(J): sec.locator('textarea').nth(i).fill(a)
    sec.locator('button:text-is("Check my predictions")').click();print(sec.locator('[role=status]').first.inner_text())
    s2=pg.locator('#ex-R1-2');s2.locator('button:text-is("Show it")').click();print(s2.locator('pre').last.inner_text()[:120])
    print(pg.evaluate('document.documentElement.scrollWidth'),er)
    pg.locator('#ex-R1-1').screenshot(path='/tmp/res/r1.png')
