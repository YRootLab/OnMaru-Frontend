// 로컬 전용. Next 개발 서버의 API 기본 주소는 /api/proxy 로 설정한다.
const http = require("node:http");
const { buildSync } = require("esbuild");
const bundle = buildSync({
  entryPoints: [
    "src/features/journey-curator/infrastructure/conversationHttpRepository.ts",
  ],
  platform: "node",
  bundle: true,
  write: false,
});
const repo = { exports: {} };
new Function("module", "exports", "require", bundle.outputFiles[0].text)(
  repo,
  repo.exports,
  require,
);
const db = repo.exports.fixtureConversationRepository;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const ids = new Map();
const remember = (id) => {
  const key = id.replace(/^exp-/, "local-");
  ids.set(key, id);
  return key;
};
const external = (value) =>
  JSON.stringify(value, (_, v) =>
    typeof v === "string"
      ? v.replace(/(^|\/explorations\/)exp-(\d+)/g, "$1local-$2")
      : v,
  );
const snippets = [
  [
    "이상의 집",
    "시인의 골목에서 시작하는 산책",
    "서촌 골목에서 시인 이상의 발자취를 만나 보세요. 작은 마당에 잠시 머물다가 골목으로 돌아나오면 동네의 소리가 더 또렷하게 들려요.",
    "문학 산책",
    "서울 종로구 자하문로7길 18",
  ],
  [
    "수성동계곡",
    "인왕산 아래 물소리를 따라",
    "옥인동 골목 끝에서 바위 사이로 흐르는 계곡을 만날 수 있어요. 평탄한 길을 따라 천천히 걸으며 산 아래 동네를 내려다보세요.",
    "가벼운 산책",
    "서울 종로구 옥인동",
  ],
  [
    "통인시장",
    "시장 골목에서 마무리하는 오후",
    "산책을 마치고 시장에 들러보세요. 따뜻한 전과 간식을 조금씩 나눠 먹으며 방금 지나온 길을 돌아보기 좋아요.",
    "시장 나들이",
    "서울 종로구 자하문로15길 18",
  ],
];
function decorate(board) {
  if (!board) return;
  const places = board.resources.filter((r) => r.ref.type === "PLACE");
  places.forEach((p, i) => {
    p.address = snippets[i][4];
    p.image =
      i === 0
        ? {
            url: "/images/hanok/hanok-interior.png",
            alt: "예시 한옥 내부",
            sourceName: "온마루 로컬 예시",
          }
        : null;
  });
  return places.map((p, i) => ({
    placeId: p.ref.id,
    rank: i + 1,
    tasteTitle: snippets[i][1],
    whyForYou: snippets[i][2],
    vibeTags: [snippets[i][3]],
    highlight: p.summary,
    bestFor: "천천히 동네를 둘러보고 싶은 분",
    practicalTips: ["방문 전에 개방 시간을 확인하세요."],
    nearbySuggestions: [snippets[(i + 1) % 3][0]],
  }));
}
const root = "http://127.0.0.1:3612";
const upstream = { hostname: "127.0.0.1", port: 3612 };
const server = http.createServer(async (req, res) => {
  try {
    const path = new URL(req.url, root).pathname;
    if (!["localhost:3613", "127.0.0.1:3613"].includes(req.headers.host))
      return res.writeHead(403).end();
    if (!path.startsWith("/api/")) {
      const proxy = http.request(
        {
          ...upstream,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (r) => {
          res.writeHead(r.statusCode, r.headers);
          r.pipe(res);
        },
      );
      proxy.on("error", () => res.writeHead(502).end());
      return req.pipe(proxy);
    }
    const json = (data, status = 200) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(external(data));
    };
    if (path.endsWith("/me/journey-credits"))
      return json({
        remainingMonthlyCredits: 30,
        monthlyLimit: 30,
        remainingDailyCredits: 5,
        dailyLimit: 5,
      });
    if (path.endsWith("/members/me"))
      return json({ id: 1, nickname: "로컬 테스트", role: "USER" });
    if (path.endsWith("/auth/csrf"))
      return json({ headerName: "X-CSRF-Token", token: "local-only" });
    if (!path.includes("/explorations")) return json({ items: [] }, 200);
    const [, key, part, runId, action] = path
      .split("/explorations")[1]
      .split("/");
    const id = ids.get(key) || key;
    let raw = "";
    for await (const chunk of req) raw += chunk;
    const input = {
      ...JSON.parse(raw || "{}"),
      explorationId: id,
      idempotencyKey: req.headers["idempotency-key"],
    };
    if (req.method === "POST" && (!id || part === "turns")) {
      const accepted = await (id
        ? db.createTurn(input)
        : db.createExploration(input));
      remember(accepted.explorationId);
      return json(accepted, 202);
    }
    if (!id) return json(await db.listExplorations());
    if (req.method === "DELETE") {
      await db.deleteExploration(input);
      return res.writeHead(204).end();
    }
    const snapshot = await db.getExploration(id);
    const places = decorate(snapshot.board);
    const turns = await db.listTurns({ explorationId: id });
    const turn = turns.items.find((t) => t.runId === runId) || turns.items[0];
    if (!part)
      return json({
        ...snapshot,
        latestRun: {
          ...snapshot.latestRun,
          runId: turn.runId,
          outcome: turn.response.outcome,
        },
      });
    if (part === "turns") {
      if (req.method === "POST") return json({ accepted: true });
      return json(turns);
    }
    if (!action)
      return json({
        ...snapshot.latestRun,
        runId,
        outcome: turn.response.outcome,
      });
    const overview = {
      intro:
        "서촌을 천천히 걷는 하루를 준비했어요. 이상의 집에서 시작해 인왕산 아래를 걷고 통인시장에서 늦은 점심을 즐겨보세요.",
      closing: "걷는 속도에 맞춰 중간에 쉬어 가세요.",
    };
    if (path.endsWith("/curation"))
      return json({ ...overview, generated: true, places, reviews: {} });
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();
    let seq = 0;
    const send = (name, data) =>
      res.write(
        "id: " +
          ++seq +
          "\nevent: " +
          name +
          "\ndata: " +
          external(data) +
          "\n\n",
      );
    if (action === "events") {
      await wait(600);
      send("run.terminal", {
        schemaVersion: "1.3",
        runId,
        sequence: 1,
        status: "COMPLETED",
        outcome: turn.response.outcome,
      });
    } else {
      await wait(450);
      send("overview", overview);
      send("reviews", {});
      for (const i of turn.query.includes("역순") ? [1, 0, 2] : [0, 1, 2]) {
        await wait(1250);
        if (res.destroyed) return;
        send("place", places[i]);
      }
      send("done", { generated: true, places: places.length });
    }
    res.end();
  } catch (e) {
    console.error(e.message);
    res.end();
  }
});
server.on("upgrade", (req, socket, head) => {
  const proxy = http.request({
    ...upstream,
    path: req.url,
    headers: req.headers,
  });
  proxy.on("upgrade", (r, s, b) => {
    socket.write(
      "HTTP/1.1 101 Switching Protocols\r\n" +
        Object.entries(r.headers)
          .map(([k, v]) => k + ": " + v)
          .join("\r\n") +
        "\r\n\r\n",
    );
    socket.write(b);
    s.write(head);
    s.pipe(socket).pipe(s);
  });
  proxy.on("error", () => socket.destroy());
  proxy.end();
});
(async () => {
  for (const query of [
    "서울 한옥 산책",
    "역순으로 도착하는 추천",
    "서촌에서 반나절 걷기",
  ]) {
    const a = await db.createExploration({ query });
    remember(a.explorationId);
    await wait(10);
  }
  server.listen(3613, "127.0.0.1");
})();
