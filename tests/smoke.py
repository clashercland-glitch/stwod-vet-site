from datetime import date,timedelta
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
home=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--no-sandbox'])
        for w in (320,390,768,1024,1440):
            page=browser.new_page(viewport={'width':w,'height':900},reduced_motion='reduce')
            errors=[];requests=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('request',lambda r: requests.append(r.url))
            page.goto(home)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),w
            assert page.locator('.scene-layer.is-visible').count()==1
            for anchor,tone in [('about','mint'),('hours','aqua'),('booking','peach'),('services','lilac')]:
                page.locator('#'+anchor).scroll_into_view_if_needed()
                page.evaluate("(id)=>document.getElementById(id).scrollIntoView({block:'start',behavior:'instant'})",anchor)
                page.wait_for_function("(tone)=>document.querySelector('#main').dataset.activeScene===tone",arg=tone)
                assert page.locator('.scene-layer.is-visible').get_attribute('data-layer')==tone
            page.goto(home)

            assert "form-action 'none'" in page.locator('meta[http-equiv="Content-Security-Policy"]').get_attribute('content')
            theme=page.locator(".theme-toggle")
            initial=page.locator("html").get_attribute("data-theme")
            theme.click();changed=page.locator("html").get_attribute("data-theme")
            assert changed!=initial
            page.reload()
            assert page.locator("html").get_attribute("data-theme")==changed
            if w<=1100:
                b=page.locator('.menu');b.click()
                assert b.get_attribute('aria-expanded')=='true';page.keyboard.press('Escape')
                assert b.get_attribute('aria-expanded')=='false'
            paw=page.locator('.paw-value-toggle').first;paw.click()
            assert paw.get_attribute('aria-expanded')=='true'
            assert page.locator('#paw-info-1').is_visible()
            assert page.locator('.week-row').count()==7 and page.locator('.current-day').count()==1
            assert page.locator('.week-row').last.locator('strong').inner_text()=='09:00–20:00'
            page.locator('[data-pet="dog"]').click()
            assert "Для собаки" in page.locator("#pet-note").inner_text()
            for s in ('exam','vaccination','diagnostics','dentistry'):
                page.goto(home)
                page.locator(f'.service-card[href="services/{s}.html"]').click()
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(w,s)
                assert page.locator('html').get_attribute('data-theme')==changed
                page.locator('summary').first.click()
                assert page.locator('details[open]').count()==1
                page.locator('.detail-grid .button').click()
                assert page.locator('#service').input_value()==s
            page.locator('.select-trigger').click()
            page.locator('[role=option][data-value=diagnostics]').click()
            assert page.locator('#service').input_value()=='diagnostics'
            page.locator('.select-trigger').press('ArrowDown')
            page.locator('[role=option][aria-selected=true]').press('Escape')
            assert page.locator('.select-trigger').get_attribute('aria-expanded')=='false'
            page.locator('[name=pet]').fill('Барсик')
            page.locator('[name=owner]').fill('Тест')
            page.locator('[name=date]').fill((date.today()+timedelta(days=2)).isoformat())
            before=len(requests)
            page.locator('button[type=submit]').click()
            assert 'Реальная заявка не отправлена' in page.locator('#result').inner_text()
            assert page.locator('[name=owner]').input_value()==''
            assert page.locator('[name=pet]').input_value()==''
            assert len(requests)==before
            assert all(x.startswith(home) for x in requests),requests
            page.goto(home+"services/vaccination.html")
            assert page.locator('#vaccines-dog').is_visible()
            page.locator('[data-vaccine=cat]').click()
            assert page.locator('#vaccines-cat').is_visible()
            assert not page.locator('#vaccines-dog').is_visible()
            page.goto(home+"services/exam.html")
            assert page.locator('.included-card').count()==6
            page.goto(home+"services/urgent.html")
            page.locator('.urgent-button').click()
            assert page.locator('[name=priority][value=urgent]').is_checked()
            assert page.locator('#priority-notice').is_visible()
            assert page.locator('[name=date]').get_attribute('readonly') is not None
            page.locator('[name=pet]').fill('Барсик')
            page.locator('[name=owner]').fill('Тест')
            before=len(requests)
            page.locator('button[type=submit]').click()
            assert 'высокий приоритет' in page.locator('#result').inner_text()
            assert len(requests)==before
            assert page.locator('#booking-admin-link').is_visible()
            page.locator('#booking-admin-link').click()
            assert page.locator('#metric-total').inner_text()=='2'
            assert page.locator('#rows tr').first.locator('.priority-badge').inner_text()=='Срочный'
            page.locator('#filter-priority').select_option('urgent')
            assert page.locator('#rows tr').count()==1
            page.get_by_role('button',name='Подтвердить',exact=True).click()
            assert page.locator('#rows .status-badge').inner_text()=='Подтверждена'
            page.get_by_role('button',name='Завершить',exact=True).click()
            assert page.locator('#metric-done').inner_text()=='1'
            page.reload()
            assert page.locator('#metric-total').inner_text()=='2'
            assert not errors,errors
            print(f'PASS viewport {w}px')
            page.close()
        browser.close()
finally:
    server.shutdown()
