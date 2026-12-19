from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome');pg=b.new_page(viewport={'width':390,'height':844});er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    pg.goto('http://localhost:8123/index.html#res-P4');pg.wait_for_timeout(1500);s=pg.locator('#ex-P4-4')
    s.locator('button:text-is("Show the rubric")').click();print(s.locator('[role=status]').last.inner_text());s.locator('.contract textarea').fill('x '*150);s.locator('button:text-is("Show the rubric")').click();print(s.locator('ul li').count(),s.locator('ul').last.is_visible())
    pg.evaluate("location.hash='residency'");pg.wait_for_timeout(300);print(pg.inner_text('#resstat'));print([t for t in pg.locator('#reslist li').all_inner_texts() if 'Z1' in t or 'P4' in t]);print(er,pg.evaluate('document.documentElement.scrollWidth'))
