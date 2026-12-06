// tests/browser-test.mjs — real headless-Chrome playthrough + screenshots.
// Drives /opt/meta-chromium/chrome over CDP with Node's built-in WebSocket
// (no libraries): serves game/ with serve.ts, plays the full chain with
// real DOM clicks, records console/page errors, and captures the 4 shots.
// Usage: node tests/browser-test.mjs
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const CHROME = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`;
const PORT = 8901;
const DEBUG_PORT = 9333;
const BASE = `http://localhost:${PORT}/`;
const SHOTS = [
  { name: '1-start.jpg', query: '?shot=start' },
  { name: '2-courtyard.jpg', query: '?shot=courtyard' },
  { name: '3-tower.jpg', query: '?shot=tower' },
  { name: '4-win.jpg', query: '?shot=win' },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const errors = [];
let passed = 0;
function check(name, cond, extra = '') {
  if (!cond) throw new Error(`FAIL: ${name} ${extra}`);
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

function startServer() {
  const proc = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: new URL('..', import.meta.url).pathname });
  proc.stdout.on('data', (d) => process.stdout.write(`[serve] ${d}`));
  proc.stderr.on('data', (d) => process.stderr.write(`[serve:err] ${d}`));
  return proc;
}

async function getTarget() {
  for (let i = 0; i < 30; i += 1) {
    try {
      const res = await fetch(`http://localhost:${DEBUG_PORT}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === 'page');
      if (page) return page;
    } catch { /* not up yet */ }
    await sleep(300);
  }
  throw new Error('Chrome DevTools target never appeared');
}

let msgId = 0;
const pending = new Map();
function send(ws, method, params = {}) {
  const id = ++msgId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(ws, expression) {
  const res = await send(ws, 'Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (res.exceptionDetails) throw new Error(`page exception: ${JSON.stringify(res.exceptionDetails)}`);
  return res.result?.value;
}

async function main() {
  const server = startServer();
  const chrome = spawn(CHROME, [
    '--headless=new', '--disable-gpu', '--no-sandbox',
    `--remote-debugging-port=${DEBUG_PORT}`,
    '--window-size=1280,860', '--hide-scrollbars', 'about:blank',
  ], { stdio: 'ignore' });
  try {
    await sleep(1500);
    const target = await getTarget();
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
    ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        errors.push(`exception: ${JSON.stringify(msg.params.exceptionDetails?.exception?.description ?? msg.params)}`);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        errors.push(`console.error: ${msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ')}`);
      } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
        errors.push(`log: ${msg.params.entry.text} ${msg.params.entry.url ?? ''}`);
      }
    };
    await send(ws, 'Runtime.enable');
    await send(ws, 'Page.enable');
    await send(ws, 'Log.enable');
    await send(ws, 'Emulation.setDeviceMetricsOverride', { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false });

    // Install a click helper in the page.
    const installHelper = `window.__click = (label) => {
      const b = [...document.querySelectorAll('button')].find((x) => (x.getAttribute('aria-label') || '') === label);
      if (!b) return 'NOT FOUND: ' + label;
      b.click(); return 'clicked: ' + label;
    };
    window.__state = () => ({
      room: document.getElementById('room-name').textContent,
      line: document.getElementById('line').textContent,
      inv: [...document.querySelectorAll('.inv-item')].map((x) => x.getAttribute('aria-label')),
      hotspots: [...document.querySelectorAll('.hotspot')].map((x) => x.getAttribute('aria-label')),
      lockVisible: !document.getElementById('lock').classList.contains('hidden'),
      winVisible: !document.getElementById('win').classList.contains('hidden'),
      dials: [...document.querySelectorAll('.dial')].map((x) => x.textContent),
    });`;

    // ---- live playthrough with real clicks ----
    await send(ws, 'Page.navigate', { url: BASE });
    await sleep(1200);
    await evaluate(ws, installHelper);
    let st = await evaluate(ws, 'window.__state()');
    check('page loads in workshop with 7 hotspots', st.room === "Tilda's Workshop" && st.hotspots.length === 7, JSON.stringify(st));

    const click = async (label) => {
      const r = await evaluate(ws, `window.__click(${JSON.stringify(label)})`);
      if (String(r).startsWith('NOT FOUND')) throw new Error(r);
      await sleep(250);
      return evaluate(ws, 'window.__state()');
    };

    st = await click('Oil can');
    check('oil can picked up', st.inv.includes('Oil Can'), JSON.stringify(st.inv));
    st = await click('Shiny button');
    check('button picked up', st.inv.includes('Brass Button'));
    st = await click('Screwdriver');
    check('screwdriver picked up', st.inv.includes('Screwdriver'));
    st = await click('Oil Can'); // select it
    st = await click('Rusted toolbox'); // oil it
    st = await click('Rusted toolbox'); // lift the lid
    check('toolbox oiled, then opens with gear + note', st.inv.includes('Brass Gear') && st.inv.includes('Torn Note'), JSON.stringify(st.inv));
    // Read the note (dialogue shows the rhyme).
    st = await click('Torn Note');
    check('note reveals the 3-1-7 rhyme', st.line.includes('3 — 1 — 7'), st.line);
    // Go to courtyard first — crow is there. (Nothing selected: an exit
    // clicked with an item selected correctly refuses the item use.)
    st = await click('To the courtyard');
    check('moved to courtyard', st.room === 'Market Courtyard' && st.hotspots.includes('Corvus the crow'));
    st = await click('Brass Button'); // select it now that we are there
    st = await click('Corvus the crow');
    check('crow traded button for tower key', st.inv.includes('Tower Key') && !st.inv.includes('Brass Button'), JSON.stringify(st.inv));
    st = await click('Tower door');
    check('bolt unlocked, lock dialog opens', st.lockVisible === true, JSON.stringify(st));
    // Turn the dials to 3-1-7: dial 1 three clicks, dial 2 one click, dial 3 seven clicks.
    for (let i = 0; i < 3; i += 1) await evaluate(ws, `document.querySelectorAll('.dial')[0].click()`);
    await evaluate(ws, `document.querySelectorAll('.dial')[1].click()`);
    for (let i = 0; i < 7; i += 1) await evaluate(ws, `document.querySelectorAll('.dial')[2].click()`);
    await sleep(200);
    st = await evaluate(ws, 'window.__state()');
    check('dials read 3-1-7', st.dials.join('') === '317', JSON.stringify(st.dials));
    await evaluate(ws, `document.getElementById('lock-try').click()`);
    await sleep(400);
    st = await evaluate(ws, 'window.__state()');
    check('door opens into the tower', st.room === 'The Clock Tower' && st.lockVisible === false, JSON.stringify(st));
    st = await click('Screwdriver');
    st = await click('Clock panel');
    check('panel opens', st.line.includes('swings open'), st.line);
    st = await click('Brass Gear');
    st = await click('Great gears');
    check('gear fitted', st.line.includes('meshes'), st.line);
    st = await click('Oil Can');
    st = await click('Great gears');
    check('gears oiled', st.line.includes('smooth as butter'), st.line);
    st = await click('Crank handle');
    check('crank picked up', st.inv.includes('Crank Handle'));
    st = await click('Crank Handle');
    st = await click('Winding socket');
    check('clock wound', st.line.includes('drinks in power'), st.line);
    st = await click('Strike lever');
    check('win screen shows', st.winVisible === true && st.line.includes('strikes twelve'), JSON.stringify(st));

    // ---- screenshots from the staged shots ----
    for (const shot of SHOTS) {
      await send(ws, 'Page.navigate', { url: BASE + shot.query });
      let ready = false;
      for (let i = 0; i < 40; i += 1) {
        await sleep(250);
        ready = await evaluate(ws, 'window.__shotReady === true');
        if (ready) break;
      }
      check(`shot ${shot.name} staged ready`, ready === true);
      const shotRes = await send(ws, 'Page.captureScreenshot', { format: 'jpeg', quality: 85 });
      const buf = Buffer.from(shotRes.data, 'base64');
      writeFileSync(new URL(`../screenshots/${shot.name}`, import.meta.url).pathname, buf);
      console.log(`  wrote screenshots/${shot.name}: ${buf.length} bytes`);
      check(`shot ${shot.name} under 256 KiB`, buf.length <= 262144, `${buf.length} bytes`);
    }

    check('no console errors, page errors or failed requests', errors.length === 0, errors.join(' | '));
    console.log(`\nBROWSER PASS: ${passed} checks, 0 errors, 4 screenshots`);
    ws.close();
  } finally {
    chrome.kill();
    server.kill();
  }
}

main().catch((err) => {
  console.error(`\nBROWSER FAIL: ${err.message}`);
  if (errors.length) console.error('page errors:', errors.join('\n'));
  process.exit(1);
});
