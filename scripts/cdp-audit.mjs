import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT_DIR = '/Users/saikiran/.gemini/antigravity/brain/19d4cdaf-e740-4881-9fa5-1e6c48c24b89/scratch/cdp-refined';
const PORT = 9231;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });
    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(String(evt.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else {
        this.events.push(msg);
      }
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    this.ws.close();
  }
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const userDataDir = `/tmp/crk-chrome-refined-${Date.now()}`;
  const chromeProc = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      `--remote-debugging-port=${PORT}`,
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let cdp;
  try {
    let targetWs = null;
    for (let i = 0; i < 30; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
        const list = await res.json();
        const page = list.find((t) => t.type === 'page');
        if (page) {
          targetWs = page.webSocketDebuggerUrl;
          break;
        }
      } catch {
        // wait
      }
      await sleep(250);
    }
    if (!targetWs) throw new Error('Chrome DevTools target not ready');

    cdp = new CdpClient(targetWs);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('DOM.enable');

    const evalJs = async (expression) => {
      const r = await cdp.send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      return r.result?.value;
    };

    const setViewport = async (width, height, mobile = false) => {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: mobile ? 2 : 1,
        mobile,
      });
    };

    const capture = async (name) => {
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      await fs.writeFile(path.join(OUT_DIR, name), Buffer.from(data, 'base64'));
    };

    const navigate = async (url) => {
      await cdp.send('Page.navigate', { url });
      await sleep(1400);
      await evalJs(`Promise.all(Array.from(document.querySelectorAll('img')).map(img => img.complete ? Promise.resolve() : new Promise(res => { img.addEventListener('load', res, { once: true }); img.addEventListener('error', res, { once: true }); setTimeout(res, 2500); })))`);
      await sleep(300);
    };

    // 1. 1440px Desktop + Dismiss Disclaimer
    await setViewport(1440, 900, false);
    await navigate('http://localhost:3000/');
    const clickedContinue = await evalJs(`(() => {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Continue to Website'));
      if (btn) { btn.click(); return true; }
      return false;
    })()`);
    await sleep(700);
    await capture('01-hero-1440.png');

    await evalJs(`window.scrollTo(0, 950)`);
    await sleep(700);
    await capture('02-chambers-1440.png');

    await evalJs(`window.scrollTo(0, 1950)`);
    await sleep(700);
    await capture('03-practice-plum-1440.png');

    await evalJs(`window.scrollTo(0, 3150)`);
    await sleep(700);
    await capture('04-advocate-ivory-1440.png');

    await evalJs(`window.scrollTo(0, 4650)`);
    await sleep(700);
    await capture('05-resources-warm-1440.png');

    await evalJs(`window.scrollTo(0, 6200)`);
    await sleep(700);
    await capture('06-footer-plum-1440.png');

    const metrics1440 = await evalJs(`(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        brokenImages: imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.src),
        totalImages: imgs.length,
      };
    })()`);

    // 2. 1920px Ultrawide/Large Desktop
    await setViewport(1920, 1080, false);
    await navigate('http://localhost:3000/');
    await sleep(600);
    await capture('07-hero-1920.png');
    const metrics1920 = await evalJs(`({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    })`);

    // 3. 768px Tablet
    await setViewport(768, 1024, true);
    await navigate('http://localhost:3000/');
    await sleep(600);
    await capture('08-hero-tablet-768.png');
    const metrics768 = await evalJs(`({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    })`);

    // 4. 390px Mobile
    await setViewport(390, 844, true);
    await navigate('http://localhost:3000/');
    await sleep(600);
    await capture('09-hero-mobile-390.png');
    const metrics390 = await evalJs(`({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth
    })`);

    // 5. Inner Pages & Telugu
    await setViewport(1440, 900, false);
    await navigate('http://localhost:3000/about');
    await capture('10-inner-about-1440.png');

    await navigate('http://localhost:3000/practice-areas/civil-law');
    await capture('11-inner-practice-detail-1440.png');

    await navigate('http://localhost:3000/te');
    await capture('12-telugu-hero-1440.png');

    await navigate('http://localhost:3000/client/login');
    await capture('13-client-login-1440.png');

    const consoleErrors = cdp.events.filter((e) => e.method === 'Runtime.exceptionThrown');

    console.log(
      JSON.stringify(
        {
          clickedContinue,
          metrics1440,
          metrics1920,
          metrics768,
          metrics390,
          consoleErrorCount: consoleErrors.length,
        },
        null,
        2
      )
    );
  } finally {
    if (cdp) cdp.close();
    chromeProc.kill('SIGKILL');
    await fs.rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
