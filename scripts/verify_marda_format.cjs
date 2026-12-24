const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Marye\\.gemini\\antigravity\\brain\\61b9a01b-a81b-47c1-85dc-3af53069d68d';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const SERVER_PORT = 4183;
const CDP_PORT = 9235;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.pdf': 'application/pdf',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        if (path.extname(urlPath)) {
          res.writeHead(404);
          res.end('Not found: ' + urlPath);
          return;
        }
        filePath = path.join(DIST_DIR, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(SERVER_PORT, '127.0.0.1', () => resolve(server));
  });
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function sendCDP(ws, method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 1000000);
    const handler = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.id === id) {
          ws.removeEventListener('message', handler);
          if (msg.error) reject(msg.error);
          else resolve(msg.result);
        }
      } catch {}
    };
    ws.addEventListener('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function run() {
  const server = await startStaticServer();
  const tmpDir = path.join(ARTIFACTS_DIR, 'scratch', 'chrome_marda_' + Date.now());
  fs.mkdirSync(tmpDir, { recursive: true });

  const chromeProc = spawn(CHROME_PATH, [
    `--remote-debugging-port=${CDP_PORT}`,
    `--user-data-dir=${tmpDir}`,
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--window-size=1440,950',
    'about:blank',
  ]);

  try {
    await wait(2000);
    const targets = await new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:${CDP_PORT}/json`, (res) => {
        let body = '';
        res.on('data', (d) => (body += d));
        res.on('end', () => resolve(JSON.parse(body)));
      }).on('error', reject);
    });

    const pageTarget = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r));

    await sendCDP(ws, 'Page.enable');
    await sendCDP(ws, 'Runtime.enable');
    await sendCDP(ws, 'Page.navigate', { url: `http://127.0.0.1:${SERVER_PORT}/` });
    await wait(2000);

    // Open Biomedical MARDA widget
    await sendCDP(ws, 'Runtime.evaluate', {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const mardaBtn = btns.find(b => b.textContent.includes('Biomedical MARDA'));
        if (mardaBtn) mardaBtn.click();
      })()`,
    });
    await wait(600);

    // Inject the exact raw ECG specification reply via React's live chat input (or direct test thread)
    // First test the actual live chat input with a click on Send
    await sendCDP(ws, 'Runtime.evaluate', {
      expression: `(() => {
        const chatInput = document.querySelector('input[placeholder*="Ask about Marye"]');
        if (!chatInput) throw new Error('MARDA input not found');
        Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(chatInput, 'ECG specification');
        chatInput.dispatchEvent(new Event('input', { bubbles: true }));
        const sendBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Send');
        if (sendBtn) sendBtn.click();
      })()`,
    });
    // Wait until a 2nd .marda-rich-msg renders (up to 20s)
    let gotReply = false;
    for (let i = 0; i < 20; i++) {
      await wait(1000);
      const countRes = await sendCDP(ws, 'Runtime.evaluate', {
        returnByValue: true,
        expression: `document.querySelectorAll('.marda-rich-msg').length`,
      });
      if (countRes.result.value >= 2) {
        gotReply = true;
        break;
      }
    }
    console.log('Got live reply:', gotReply);

    const check = await sendCDP(ws, 'Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const richMsgs = Array.from(document.querySelectorAll('.marda-rich-msg'));
        const last = richMsgs[richMsgs.length - 1];
        const txt = last ? last.innerText : '';
        return {
          richCount: richMsgs.length,
          hasRawStars: txt.includes('**'),
          hasRawHashes: txt.includes('###'),
          hasRawLatex: /\\$(?:\\\\ge|\\\\le|\\\\mu|\\\\pm)|\\\\ge\\b|\\\\le\\b/.test(txt),
          hasHeadingTags: last ? last.querySelectorAll('h4').length : 0,
          hasListTags: last ? last.querySelectorAll('ul, ol').length : 0,
          hasStrongTags: last ? last.querySelectorAll('strong').length : 0,
          preview: txt.slice(0, 450),
        };
      })()`,
    });
    console.log('\n=== MARDA RENDER CHECK ===');
    console.log(JSON.stringify(check.result.value, null, 2));

    const shot = await sendCDP(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, 'marda_formatted_chat.png'), Buffer.from(shot.data, 'base64'));
    console.log('Saved marda_formatted_chat.png');

    ws.close();
  } finally {
    chromeProc.kill();
    server.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
