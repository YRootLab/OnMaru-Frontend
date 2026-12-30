import { setTimeout as wait } from 'node:timers/promises';
import { randomUUID } from 'node:crypto';
const roomId = 'demo',
  planId = 'fixture';
function install() {
  window.lcp = null;
  const Socket = window.WebSocket;
  window.WebSocket = class extends Socket {
    constructor(...args) {
      super(...args);
      if (this.url.includes('/map-rooms/')) window.room = this;
    }
  };
  new PerformanceObserver((entries) => (window.lcp = entries.getEntries().at(-1).startTime)).observe({
    type: 'largest-contentful-paint',
    buffered: true,
  });
  window.draws = 0;
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
    renderers: new window.Map(),
    supportsFiber: true,
    inject: () => 1,
    onCommitFiberUnmount() {},
    onCommitFiberRoot(_, root) {
      // React PerformedWork on AccountEditor covers the inline schedule rows.
      function scan(node) {
        for (; node; node = node.sibling) {
          if (node.type?.name === 'AccountEditor' && node.flags & 1) window.draws++;
          if (node.child) scan(node.child);
        }
      }
      scan(root.current);
    },
  };
  class Map {
    constructor(el) {
      this.el = el;
      window.testMap = this;
    }
    setCenter() {}
    panTo() {}
    setLevel() {}
    setBounds() {}
    relayout() {}
  }
  class LatLng {
    constructor(lat, lng) {
      this.getLat = () => lat;
      this.getLng = () => lng;
    }
  }
  class CustomOverlay {
    constructor({ map, content, position }) {
      this.el = content;
      map.el.append(content);
      this.setPosition(position);
    }
    setMap() {
      this.el.remove();
    }
    setPosition(p) {
      if (this.el.textContent === 'PeerA')
        requestAnimationFrame(() => window.display(Math.round((p.getLat() - 35) * 10000)));
    }
  }
  window.kakao = {
    maps: {
      Map,
      LatLng,
      CustomOverlay,
      load: (f) => f(),
      LatLngBounds: class {
        extend() {}
      },
      Polyline: class {
        setPath() {}
        setMap() {}
      },
      event: {
        addListener: (map, key, f) => (map[key] = f),
        removeListener: (map, key) => delete map[key],
      },
    },
  };
}
export async function pair(browser, url, count, mobile) {
  const summary = Array.from({ length: count }, (_, i) => ({
    dayId: String(i),
    date: new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
  }));
  const meta = {
    planId,
    title: 'Demo',
    startDate: summary[0].date,
    endDate: summary.at(-1).date,
    planRevision: 1,
    metaVersion: 1,
  };
  const place = {
    name: 'Cafe',
    placeId: 'food',
    category: 'FOOD',
    address: 'Fixture',
    catalogRevisionId: 'demo',
  };
  const stop = (name) => ({
    name,
    stopId: name,
    stopVersion: 1,
    kind: 'FOOD',
    stayMin: 30,
    point: { lat: 35, lng: 127 },
  });
  const stops = [stop('Start')];
  const dayTwo = [];
  const sockets = [];
  const frame = (type, payload) => JSON.stringify({ v: 1, type, payload });
  const head = () => ({ planId, roomId, revision: meta.planRevision });
  const state = { search: 0, cancel: 0, changes: 0, sends: [], latencies: [] };
  const contexts = [];
  for (const id of [0, 1]) {
    const context = await browser.newContext({
      serviceWorkers: 'block',
      viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    contexts.push(context);
    const page = await context.newPage();
    page.setDefaultTimeout(30000);

    await page.exposeFunction('display', (i) => state.latencies.push({ end: performance.now(), i }));
    page.on('requestfailed', (req) => {
      if (req.url().endsWith('/catalog/search')) state.cancel++;
    });
    await page.routeWebSocket(/.*/, (ws) => {
      if (!ws.url().includes('/map-rooms/')) {
        // The local Next development stream carries hydration metadata. Drop all client logs and reloads.
        const key = new URL(ws.url()).searchParams.get('id');
        if (key && ws.url().startsWith('ws://localhost:3000/_next/hmr?')) {
          const server = ws.connectToServer();
          ws.onMessage(() => {});
          server.onMessage((m) => {
            if (Buffer.isBuffer(m) && m[0] === 0) ws.send(m);
          });
        }
        return;
      }
      sockets[id] = ws;
      ws.onMessage((raw) => {
        const msg = JSON.parse(raw);
        if (id === 0 && msg.type === 'CURSOR' && msg.payload.lat != null) {
          state.sends.push(performance.now());
          setTimeout(() => (state.pending = msg.payload), 25);
        }
      });
      ws.send(frame('WELCOME', { room: { id: roomId }, me: { memberId: String(id) } }));
      ws.send(frame('PLAN_READY', { ...head(), sessionId: 'session' + id }));
    });
    await page.addInitScript(install);
    await page.route('**/*', async (route) => {
      const req = route.request(),
        u = new URL(req.url()),
        path = u.pathname;
      if (req.resourceType() === 'stylesheet' && !path.includes('_next'))
        return route.fulfill({ contentType: 'text/css', body: ' ' });
      if (path.endsWith('/sdk.js'))
        return route.fulfill({ contentType: 'application/javascript', body: 'void 0' });
      const headers = {
        'access-control-allow-origin': new URL(url).origin,
        'access-control-allow-credentials': 'true',
        'access-control-allow-headers':
          req.headers()['access-control-request-headers'] || 'content-type',
        'access-control-allow-methods': 'GET,POST,OPTIONS',
      };
      const reply = (json) => route.fulfill({ json, headers });
      const data = (data) => reply({ schemaVersion: '1.2', data });
      if (req.method() === 'OPTIONS') return reply({});
      if (path.endsWith('/members/me'))
        return reply({ id: String(id), displayName: 'Demo', onboardingCompleted: true });
      if (path.endsWith('/auth/csrf')) return reply({ token: randomUUID(), headerName: 'X-CSRF-TOKEN' });
      if (path.endsWith('/trip-plans/fixture')) {
        const i = Number(u.searchParams.get('anchorDayId'));
        await wait(50);
        return data({
          roomId,
          meta,
          summary,
          days: summary
            .slice(i, i + 7)
            .map((d) => ({
              ...d,
              dayVersion: 1,
              stops: d.dayId === '0' ? stops : d.dayId === '1' ? dayTwo : [],
              legs: [],
            })),
        });
      }
      if (path.endsWith('/changes')) {
        state.changes++;
        const after = Number(u.searchParams.get('after'));
        return data({
          items: Array.from({ length: meta.planRevision - after }, (_, i) => ({
            revision: after + i + 1,
          })),
          throughRevision: meta.planRevision,
          hasMore: false,
        });
      }
      if (path.endsWith('/catalog/search')) {
        state.search++;
        return reply({ items: [place] });
      }
      if (path.endsWith('/preview')) {
        const cmd = req.postDataJSON();
        return data({
          opId: cmd.opId,
          atRevision: cmd.baseRevision,
          days: [
            {
              dayId: '0',
              visits: [{ visitKey: cmd.operations[0].clientId, arrivalMin: null, departureMin: null }],
            },
          ],
        });
      }
      if (path.endsWith('/commands')) {
        const cmd = req.postDataJSON();
        if (
          cmd.baseRevision !== meta.planRevision ||
          cmd.operations[0]?.toDayId !== '0' ||
          cmd.operations[0]?.place?.placeId !== place.placeId
        )
          return route.fulfill({ status: 409, headers, json: { code: 'REVISION_CONFLICT' } });
        await wait(25);
        stops.push(stop('Cafe' + meta.planRevision));
        meta.planRevision++;
        const message = frame('PLAN_CHANGED', head());
        const send = () => sockets.forEach((ws) => ws.send(message));
        setTimeout(send, state.httpFirst ? 120 : 25);
        setTimeout(send, 180);
        await wait(state.httpFirst ? 25 : 120);
        return data({ opId: cmd.opId, planRevision: meta.planRevision });
      }
      if (
        req.method() === 'GET' &&
        (req.url() === url || (u.origin === new URL(url).origin && path.startsWith('/_next/static/')))
      )
        return route.continue();
      return route.abort();
    });
  }
  return {
    dayTwo,
    contexts,
    pages: contexts.map((c) => c.pages()[0]),
    state,
    meta,
    stops,
    stop,
    sockets,
    frame,
  };
}

async function trial(browser, url, count, mobile) {
  const { contexts, pages, state, meta, stops, stop, sockets, frame } = await pair(
    browser,
    url,
    count,
    mobile,
  );
  const [a, b] = pages;
  let phase = 'open';
  const ready = (p) => p.getByText('실시간 연결됨', { exact: true }).waitFor();
  const click = (name) =>
    a
      .locator('button')
      .filter({ hasText: name })
      .last()
      .evaluate((el) => el.click());
  try {
    await Promise.all(
      pages.map(async (p) => {
        await p.goto(url, { timeout: 60000, waitUntil: 'commit' });
        await ready(p);
        await p.locator('[aria-label="1일차 1번 Start"]').waitFor();
      }),
    );
    console.log(JSON.stringify({ count, mobile, lcp: await a.evaluate(() => window.lcp) }));
    for (let n = 0; n < Number(process.env.PLANNER_PAIRS || 30); n++) {
      for (const reference of n % 2 ? [false, true] : [true, false]) {
        state.httpFirst = n % 2 === 0;
        state.sends = [];
        state.latencies = [];
        state.search = state.cancel = 0;
        const ordinal = meta.planRevision;
        const name = 'Cafe' + ordinal;
        phase = 'search';
        await click('장소 추가');
        const box = a.locator('input[type=search]').last();
        await box.waitFor();
        if (!n && reference) await box.fill('Cafe');
        const result = a
          .locator('button')
          .filter({ hasText: /Cafe.*추가/ })
          .last();
        await result.waitFor();
        const select = performance.now();
        await result.evaluate((el) => el.click());
        await a.getByText('미리 보기', { exact: true }).last().waitFor();
        const selection = performance.now() - select;
        await click('미리 보기');
        const save = a.getByRole('button', { name: '저장 확정' });
        await save.waitFor();
        phase = 'cursor';
        const renders = await b.evaluate(() => window.draws);
        const batch = setInterval(() => {
          if (!state.pending) return;
          const cursors = Array.from({ length: 19 }, (_, i) => ({
            ...state.pending,
            memberId: String(i ? i + 1 : 0),
            displayName: i ? 'Other' + i : 'PeerA',
          }));
          state.pending = null;
          setTimeout(() => sockets[1].send(frame('CURSORS', { cursors })), 25);
        }, 80);
        // Use runner time for both ends. The scheduled input offset includes any dispatch jitter.
        const begin = performance.now();
        try {
          await a.evaluate(async (ref) => {
            const start = performance.now();
            for (let i = 0; i < 100; i++) {
              const lat = 35 + i / 10000,
                lng = 127;
              if (ref) window.room.send(JSON.stringify({ type: 'CURSOR', v: 1, payload: { lat, lng } }));
              else window.testMap.mousemove({ latLng: new window.kakao.maps.LatLng(lat, lng) });
              await new Promise((resolve) =>
                setTimeout(resolve, Math.max(0, start + 10 * (i + 1) - performance.now())),
              );
            }
          }, reference);
        } finally {
          clearInterval(batch);
        }
        const elapsed = performance.now() - begin;
        await wait(200);
        state.pending = null;
        const commits = (await b.evaluate(() => window.draws)) - renders;
        phase = 'save';
        const start = performance.now();
        const watch = (label) =>
          b
            .locator('[aria-label="' + label + '"]')
            .evaluate((el) => el.getBoundingClientRect().width > 0)
            .then((ok) => {
              if (!ok) throw Error('hidden');
              return performance.now() - start;
            });
        const [, list, map] = await Promise.all([
          save.evaluate((el) => el.click()),
          watch(name + ' 방문 정보'),
          watch('1일차 ' + (ordinal + 1) + '번 ' + name),
        ]);
        await ready(a);
        await a.locator('[aria-label="' + name + ' 방문 정보"]').waitFor();
        await ready(b);
        const latencies = state.latencies.map(({ end, i }) => Math.round(end - begin - 10 * i));
        if (!latencies.length || !renders || !state.sends.length) throw Error('instrument');
        console.log(
          JSON.stringify({
            count,
            mobile,
            n,
            reference,
            selection,
            list,
            map,
            both: Math.max(list, map),
            renders,
            commits,
            search: state.search,
            cancel: state.cancel,
            sends: state.sends.length,
            firstSecond: state.sends.filter((t) => t - state.sends[0] < 1000).length,
            elapsed,
            latencies,
          }),
        );
      }
    }
    phase = 'reconnect';
    const lost = performance.now();
    await sockets[1].close({ code: 1001 });
    await b.getByText('읽기 전용', { exact: true }).waitFor();
    stops.push(stop('Third'), stop('Fourth'));
    meta.planRevision += 2;
    sockets[0].send(frame('PLAN_HEAD', { roomId, planId, revision: meta.planRevision }));
    await Promise.all(
      pages.map(async (p) => {
        await p.getByText('계정 일정 · 버전 ' + meta.planRevision).waitFor();
        await ready(p);
        const order = await p
          .locator('[aria-label$=" 방문 정보"]')
          .evaluateAll((nodes) => nodes.map((node) => node.ariaLabel.split(' ')[0]));
        const pins = await p
          .locator('[aria-label="여행 경로 지도"] button[aria-label*="번 "]')
          .evaluateAll((nodes) => nodes.map((node) => node.ariaLabel.split(' ')[2]));
        for (const names of [order, pins])
          if (names.join() !== stops.map((s) => s.name).join()) throw Error('order');
      }),
    );
    console.log(
      JSON.stringify({
        count,
        mobile,
        changes: state.changes,
        recovery: performance.now() - lost,
        revision: meta.planRevision,
      }),
    );
  } catch {
    console.error('Failed at ' + phase);
    throw Error(phase);
  } finally {
    await Promise.all(contexts.map((c) => c.close()));
  }
}
export async function run(browser, url) {
  for (const mobile of [false, true])
    for (const count of [14, 60]) await trial(browser, url, count, mobile);
}
