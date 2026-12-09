from playwright.sync_api import sync_playwright
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'docs/index.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=b.new_page(); errs=[];page.on('pageerror',lambda e: errs.append(str(e)))
 page.set_content(p.read_text().replace('<script src="config.js"></script>', '<script>window.KU_VOTE_API="https://example.workers.dev";const mockCounts={wahaj:0,madar:0,bayan:0,noor:0,barq:0},mockEmails=new Set();window.fetch=async (url,opts={})=>{let status=200,data={};if(opts.method===\'POST\'){let d=JSON.parse(opts.body),email=d.email.toLowerCase().trim();if(email.startsWith(\'reset-\')){Object.keys(mockCounts).forEach(k=>mockCounts[k]=0);mockEmails.clear();data.reset=true;}else if(mockEmails.has(email)){status=409;}else{mockEmails.add(email);mockCounts[d.choice]++;}}data.counts={...mockCounts};return new Response(JSON.stringify(data),{status});};</script>'));
 page.locator('#voterEmail').fill('one@example.com');page.locator('input[name=vote][value=wahaj]').check();page.locator('#castVote').click();page.wait_for_function("document.querySelector('#voteStatus').textContent.includes('recorded')");assert page.locator('#totalVotes').inner_text()=='1';assert '100%' in page.locator('#voteResults').inner_text()
 page.locator('#voterEmail').fill('ONE@example.com');page.locator('input[name=vote][value=madar]').check();page.locator('#castVote').click();page.wait_for_function("document.querySelector('#voteStatus').textContent.includes('already')");assert page.locator('#totalVotes').inner_text()=='1'
 page.on('dialog',lambda d:d.accept());page.locator('#voterEmail').fill('RESET-example');page.locator('#castVote').click();page.wait_for_function("document.querySelector('#voteStatus').textContent.includes('reset')");assert page.locator('#totalVotes').inner_text()=='0'
 page.locator('#lang').click();assert page.locator('html').get_attribute('dir')=='rtl';assert not errs,errs
 b.close();print('PASS: browser voting, duplicate status, percentages, reset confirmation, RTL (mock API)')
