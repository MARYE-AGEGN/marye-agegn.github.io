const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ART = 'C:\\Users\\Marye\\.gemini\\antigravity\\brain\\61b9a01b-a81b-47c1-85dc-3af53069d68d';
const DIST = path.resolve('dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
};

const srv = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0];
  let fp = path.join(DIST, u === '/' ? 'index.html' : u);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) fp = path.join(DIST, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
  fs.createReadStream(fp).pipe(res);
});

srv.listen(4187, 'localhost', async () => {
  const tmp = path.join(ART, 'scratch', 'chrome_aiwriter_' + Date.now());
  fs.mkdirSync(tmp, { recursive: true });
  const cp = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--remote-debugging-port=9239',
    '--user-data-dir=' + tmp,
    '--headless=new',
    '--disable-gpu',
    '--window-size=1440,980',
    'about:blank',
  ]);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  try {
    await wait(2000);
    const targets = await new Promise((res, rej) =>
      http.get('http://127.0.0.1:9239/json', (r) => {
        let b = '';
        r.on('data', (d) => (b += d));
        r.on('end', () => res(JSON.parse(b)));
      }).on('error', rej)
    );
    const ws = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r));
    const send = (m, p = {}) =>
      new Promise((res, rej) => {
        const id = Math.floor(Math.random() * 1e6);
        const h = (e) => {
          const d = JSON.parse(e.data);
          if (d.id === id) {
            ws.removeEventListener('message', h);
            d.error ? rej(d.error) : res(d.result);
          }
        };
        ws.addEventListener('message', h);
        ws.send(JSON.stringify({ id, method: m, params: p }));
      });
    await send('Page.enable');
    await send('Runtime.enable');

    // 1. Capture Public Blog Reader Modal with rich Markdown
    await send('Page.navigate', { url: 'http://localhost:4187/#blog' });
    await wait(2000);
    await send('Runtime.evaluate', {
      expression: `(() => {
        const btn = document.querySelector('.read-article-btn');
        if (btn) btn.click();
      })()`,
    });
    await wait(600);
    const blogCheck = await send('Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const body = document.querySelector('.article-content-body');
        return {
          opened: !!body,
          h3Count: body ? body.querySelectorAll('h3').length : 0,
          listCount: body ? body.querySelectorAll('ol, ul').length : 0,
          hasRawHashes: body ? body.innerText.includes('###') : false,
        };
      })()`,
    });
    console.log('BLOG READER CHECK:', JSON.stringify(blogCheck.result.value));
    let shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART, 'public_blog_reader.png'), Buffer.from(shot.data, 'base64'));

    // 2. Open Admin Dashboard -> Articles & Posts -> + New Article
    await send('Page.navigate', { url: 'http://localhost:4187/#admin' });
    await wait(800);
    await send('Runtime.evaluate', {
      expression: `sessionStorage.setItem('__dev_admin_bypass__', 'true'); window.location.reload();`,
    });
    await wait(2000);
    await send('Runtime.evaluate', {
      expression: `(() => {
        const navBtn = Array.from(document.querySelectorAll('.admin-nav-btn')).find(b => b.textContent.includes('Articles & Posts'));
        if (navBtn) navBtn.click();
      })()`,
    });
    await wait(700);
    await send('Runtime.evaluate', {
      expression: `(() => {
        const newBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('+ New Article'));
        if (newBtn) newBtn.click();
      })()`,
    });
    await wait(600);
    await send('Runtime.evaluate', {
      expression: `(() => {
        const ai = Array.from(document.querySelectorAll('strong')).find(s => s.textContent.includes('AI Writing & Humanizer Assistant'));
        if (ai) ai.scrollIntoView({ behavior: 'instant', block: 'center' });
      })()`,
    });
    await wait(400);
    shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART, 'admin_ai_blog_writer.png'), Buffer.from(shot.data, 'base64'));

    // 3. Switch to Media Items -> + Add New Media
    await send('Runtime.evaluate', {
      expression: `(() => {
        const navBtn = Array.from(document.querySelectorAll('.admin-nav-btn')).find(b => b.textContent.includes('Media Items'));
        if (navBtn) navBtn.click();
      })()`,
    });
    await wait(700);
    await send('Runtime.evaluate', {
      expression: `(() => {
        const newBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('+ Add New Media'));
        if (newBtn) newBtn.click();
      })()`,
    });
    await wait(600);
    await send('Runtime.evaluate', {
      expression: `(() => {
        const ai = Array.from(document.querySelectorAll('strong')).find(s => s.textContent.includes('AI Media Copy Assistant'));
        if (ai) ai.scrollIntoView({ behavior: 'instant', block: 'center' });
      })()`,
    });
    await wait(400);
    shot = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ART, 'admin_ai_media_writer.png'), Buffer.from(shot.data, 'base64'));

    console.log('ALL SCREENSHOTS SAVED!');
    ws.close();
  } finally {
    cp.kill();
    srv.close();
  }
});
