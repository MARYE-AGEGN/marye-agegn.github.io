const http = require('http');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTIFACTS_DIR = 'C:\\Users\\Marye\\.gemini\\antigravity\\brain\\61b9a01b-a81b-47c1-85dc-3af53069d68d';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const SERVER_PORT = 4181;
const CDP_PORT = 9233;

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
  await wait(450);
  const shot = await sendCDP(ws, 'Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, filename), Buffer.from(shot.data, 'base64'));
  console.log('Saved', filename);
}

async function run() {
  const server = await startStaticServer();
  const tmpDir = path.join(ARTIFACTS_DIR, 'scratch', 'chrome_polish_' + Date.now());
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
    await wait(2500);

    // 1. Audit Privacy Notice removal & dark backgrounds
    const initialAudit = await sendCDP(ws, 'Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => {
        const bodyText = document.body.innerText;
        const hasPrivacyNotice = bodyText.toLowerCase().includes('privacy notice');
        const hasPublicVersionsOnly = bodyText.toLowerCase().includes('public versions only');
        const pubCardBg = getComputedStyle(document.querySelector('.publications-direction-item')).backgroundColor;
        const skillPillBg = getComputedStyle(document.querySelector('.skill-pill')).backgroundColor;
        const thesisBoxBg = getComputedStyle(document.querySelector('.education-thesis-box')).backgroundColor;
        const expPeriodBg = getComputedStyle(document.querySelector('.experience-header-row span')).backgroundColor;
        const activeNavBg = getComputedStyle(document.querySelector('.nav-desktop .nav-item-link.active')).backgroundImage;
        const catPillBg = getComputedStyle(document.querySelector('.category-pill')).backgroundColor;
        return {
          hasPrivacyNotice,
          hasPublicVersionsOnly,
          pubCardBg,
          skillPillBg,
          thesisBoxBg,
          expPeriodBg,
          activeNavBg,
          catPillBg,
          hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      })()`,
    });
    console.log('\n=== VISUAL & POLICY AUDIT ===');
    console.log(JSON.stringify(initialAudit.result.value, null, 2));

    // Capture navbar, experience, publications
    await captureSection(ws, '#home', 'polish_4_navbar_tabs.png');
    await captureSection(ws, '#publications', 'polish_1_publications.png');
    await captureSection(ws, '#experience', 'polish_1b_experience.png');

    // 2. Test submitting a Review in #reviews
    await sendCDP(ws, 'Runtime.evaluate', {
      expression: `(() => {
        const setVal = (sel, val) => {
          const el = document.querySelector(sel);
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
            || Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
          if (el.tagName === 'TEXTAREA') {
            Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(el, val);
          } else {
            Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(el, val);
          }
          el.dispatchEvent(new Event('input', { bubbles: true }));
        };
        setVal('#review-name', 'Dr. Samuel T.');
        setVal('#review-role', 'Hospital Director');
        setVal('#review-org', 'Gondar Referral Hospital');
        setVal('#review-title', 'Dependable Clinical Engineering Partner');
        setVal('#review-comment', 'Marye delivered thorough equipment commissioning, electrical safety checks, and practical operator training.');
        document.querySelector('#reviews form button[type="submit"]').click();
      })()`,
    });
    await wait(1200);
    await captureSection(ws, '#reviews', 'polish_2_reviews_section.png');

    // 3. Test submitting Quick Feedback & Rating in #contact
    await sendCDP(ws, 'Runtime.evaluate', {
      expression: `(() => {
        const nameEl = document.querySelector('#qf-name');
        const commentEl = document.querySelector('#qf-comment');
        Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(nameEl, 'Selamawit B.');
        nameEl.dispatchEvent(new Event('input', { bubbles: true }));
        Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(commentEl, 'Clear, well-structured portfolio with crisp tabs and fast MARDA answers!');
        commentEl.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('#contact form button[type="submit"]').click();
      })()`,
    });
    await wait(1200);
    await captureSection(ws, '#contact', 'polish_3_contact_feedback.png');

    const postSubmitCheck = await sendCDP(ws, 'Runtime.evaluate', {
      returnByValue: true,
      expression: `(() => ({
        reviewCardsRendered: document.querySelectorAll('.review-card').length,
        reviewsAvgText: document.querySelector('.reviews-avg-badge')?.innerText || '',
        quickFeedbackStatus: document.querySelector('#contact [role="status"]')?.innerText || '',
      }))()`,
    });
    console.log('\n=== INTERACTIVE SUBMISSION CHECK ===');
    console.log(JSON.stringify(postSubmitCheck.result.value, null, 2));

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
