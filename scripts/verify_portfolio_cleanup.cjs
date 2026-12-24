const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Marye\\.gemini\\antigravity\\brain\\61b9a01b-a81b-47c1-85dc-3af53069d68d';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const SERVER_PORT = 4179;
const CDP_PORT = 9231;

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

async function captureSection(ws, selector, filename) {
  await sendCDP(ws, 'Runtime.evaluate', {
    expression: `(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
    })()`,
  });
  await wait(500);
  const shot = await sendCDP(ws, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, filename), Buffer.from(shot.data, 'base64'));
  console.log('Saved', filename);
}

async function run() {
  const server = await startStaticServer();
  console.log(`Serving dist/ at http://127.0.0.1:${SERVER_PORT}`);

  const tmpDir = path.join(ARTIFACTS_DIR, 'scratch', 'chrome_cleanup_' + Date.now());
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

  const consoleErrors = [];
  const failedRequests = [];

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

    ws.addEventListener('message', (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.method === 'Runtime.exceptionThrown') {
          consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
        }
        if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
          consoleErrors.push(msg.params.entry.text);
        }
        if (msg.method === 'Network.responseReceived' && msg.params.response.status >= 400) {
          failedRequests.push(`${msg.params.response.status} ${msg.params.response.url}`);
        }
      } catch {}
    });

    await sendCDP(ws, 'Page.enable');
    await sendCDP(ws, 'Runtime.enable');
    await sendCDP(ws, 'Log.enable');
    await sendCDP(ws, 'Network.enable');

    await sendCDP(ws, 'Page.navigate', { url: `http://127.0.0.1:${SERVER_PORT}/` });
    await wait(3000);

    const auditRes = await sendCDP(ws, 'Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const text = document.body.innerText;
        const forbidden = [
          'Chapter 01', 'Chapter 02', 'CHAPTER 01', 'CHAPTER 02',
          'Schema Prepared', 'Automated Indexing', 'Enabling Impossible',
          'Dynamic Healthcare Platform', 'Hosted via GitHub Pages',
          'Academic Integrity Policy', 'Media file unavailable',
          '1 Verified Case Study', 'Trajectory at a Glance', 'Academic Continuum',
        ];
        const foundForbidden = forbidden.filter(f => text.toLowerCase().includes(f.toLowerCase()));
        const iframes = Array.from(document.querySelectorAll('iframe')).map(i => i.src);
        const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-item-link')).map(el => el.textContent.trim());
        const footerLinks = Array.from(document.querySelectorAll('.footer-links a')).map(a => a.textContent.trim());
        const serviceCount = document.querySelectorAll('.service-card').length;
        const expCount = document.querySelectorAll('.experience-card').length;
        const docCards = document.querySelectorAll('.document-card').length;
        const hasCvSpotlight = !!document.querySelector('.cv-spotlight-card');
        const brokenImages = Array.from(document.querySelectorAll('img')).filter(img => img.complete && img.naturalWidth === 0).map(i => i.src);
        return {
          title: document.title,
          foundForbidden,
          iframes,
          navLinks,
          footerLinks,
          serviceCount,
          expCount,
          docCards,
          hasCvSpotlight,
          brokenImages,
          hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      })()`,
    });

    console.log('\n=== DOM AUDIT RESULTS ===');
    console.log(JSON.stringify(auditRes.result.value, null, 2));
    console.log('Console Errors:', consoleErrors.length, consoleErrors);
    console.log('Failed Requests (>=400):', failedRequests.length, failedRequests);

    await captureSection(ws, '#home', 'cleanup_1_home.png');
    await captureSection(ws, '#about', 'cleanup_2_about.png');
    await captureSection(ws, '#documents', 'cleanup_3_documents.png');
    await captureSection(ws, 'footer.site-footer', 'cleanup_4_footer.png');

    ws.close();
  } finally {
    chromeProc.kill();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
