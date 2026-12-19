import json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':390,'height':844});er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('http://localhost:8123/index.html#res-P1');pg.wait_for_timeout(1500)
    sec=pg.locator('#ex-P1-1');sec.locator('button:text-is("Check my predictions")').click();print(sec.locator('[role=status]').first.inner_text())
    J=json.load(open('/tmp/py/pred.json'))
    for i,(c,a) in enumerate(J): sec.locator('textarea').nth(i).fill(a if i%3 else 'wrong')
    sec.locator('button:text-is("Check my predictions")').click();print(sec.locator('[role=status]').first.inner_text())
    s2=pg.locator('#ex-P1-2');print(s2.locator('.contract').first.inner_text()[:200]);s2.locator('button:text-is("Show it")').click();print(len(s2.locator('pre').last.inner_text()))
    pg.evaluate("RB.go('res-P3')");pg.wait_for_timeout(300);s3=pg.locator('#ex-P3-1');J=json.load(open('/tmp/py/jspred.json'))
    for i,(c,a) in enumerate(J): s3.locator('textarea').nth(i).fill(a)
    s3.locator('button:text-is("Check my predictions")').click();print(s3.locator('[role=status]').first.inner_text(),pg.evaluate('document.documentElement.scrollWidth'),er)
    pg.locator('#ex-P1-1').screenshot(path='/tmp/res/pred.png') if False else None
