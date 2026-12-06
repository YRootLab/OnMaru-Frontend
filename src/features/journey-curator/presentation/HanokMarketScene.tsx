import styled from "@emotion/styled";

/**
 * 여정을 찾는 동안 보여 주는 아이소메트릭 한옥·전통시장 장면.
 * 기와지붕 한옥, 차양을 친 시장 좌판, 줄에 걸린 청사초롱, 솥에서 오르는 김, 골목을 걷는 사람으로
 * "한옥과 시장 사이를 둘러보며 고르는 중"이라는 느낌을 준다. 모션 감소 설정에서는 정지 장면만 보인다.
 */
export default function HanokMarketScene({ label = "한옥과 전통시장 골목을 둘러보며 여정을 준비하는 모습" }: { label?: string }) {
  return (
    <Scene role="img" aria-label={label}>
      <svg viewBox="0 0 360 210" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="hms-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff7ef" />
            <stop offset="1" stopColor="#fdeee2" />
          </linearGradient>
          <linearGradient id="hms-roof" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a4d57" />
            <stop offset="1" stopColor="#2f323a" />
          </linearGradient>
        </defs>
        <rect width="360" height="210" rx="18" fill="url(#hms-sky)" />
        <circle className="sun" cx="300" cy="44" r="18" fill="#ffd9b0" />
        <path d="M0 118 Q40 84 82 100 Q120 70 168 94 Q214 66 258 92 Q300 76 360 98 L360 140 L0 140 Z" fill="#f3dfcc" />
        <path d="M0 128 Q52 106 104 120 Q150 100 200 118 Q252 102 300 116 Q332 108 360 116 L360 150 L0 150 Z" fill="#ead2bc" />

        {/* 지면: 마당과 골목 */}
        <path d="M180 92 L330 150 L180 208 L30 150 Z" fill="#efe1cd" />
        <path d="M180 92 L330 150 L180 208 L30 150 Z" fill="none" stroke="#e2cfb4" strokeWidth="1" />
        <path className="lane" d="M70 158 L180 116 L300 162" fill="none" stroke="#dcc6a6" strokeWidth="10" strokeLinecap="round" />

        <ellipse cx="150" cy="158" rx="66" ry="10" fill="#d8c2a3" opacity="0.6" />
        {/* 소나무 */}
        <g className="pine">
          <rect x="44" y="128" width="3" height="16" fill="#7a5a3c" />
          <path d="M45.5 102 L58 124 L33 124 Z M45.5 112 L61 134 L30 134 Z" fill="#5f8f6a" />
        </g>
        <g className="pine">
          <rect x="318" y="140" width="3" height="14" fill="#7a5a3c" />
          <path d="M319.5 118 L330 136 L309 136 Z M319.5 126 L333 146 L306 146 Z" fill="#6f9c78" />
        </g>
        {/* 한옥: 기단, 벽, 기와지붕 */}
        <g className="hanok-wrap" transform="translate(-48 -36) scale(1.3)">
        <g className="hanok">
          <path d="M92 132 L150 110 L208 132 L150 154 Z" fill="#d9c7ab" />
          <path d="M100 130 L150 111 L150 133 L100 152 Z" fill="#f6efe3" />
          <path d="M150 111 L200 130 L200 152 L150 133 Z" fill="#e8dcc9" />
          <path d="M112 136 L112 148 M124 131 L124 144 M136 127 L136 139" stroke="#a5784f" strokeWidth="2" />
          <path d="M162 126 L162 139 M176 131 L176 144 M188 136 L188 148" stroke="#a5784f" strokeWidth="2" />
          <path d="M140 129 L148 126 L148 141 L140 144 Z" fill="#c98f5b" />
          <path d="M84 116 Q150 80 216 116 Q206 108 150 92 Q94 108 84 116 Z" fill="url(#hms-roof)" />
          <path d="M80 118 Q96 108 110 110 L150 95 L190 110 Q204 108 220 118 Q200 112 150 101 Q100 112 80 118 Z" fill="#23252b" />
          <path d="M104 108 L150 90 L196 108" stroke="#666b78" strokeWidth="1.2" fill="none" />
          <circle className="window-light" cx="175" cy="138" r="3.2" fill="#ffcf7a" />
        </g>
        </g>

        {/* 시장 좌판 두 채 */}
        <g className="stall stall-a">
          <path d="M226 150 L256 139 L286 150 L256 161 Z" fill="#cfae84" />
          <path d="M230 150 L230 162 L256 172 L256 160 Z" fill="#b98e5f" />
          <path d="M256 160 L256 172 L282 162 L282 150 Z" fill="#a67c4f" />
          <path d="M222 136 L254 124 L290 137 L258 149 Z" fill="#c4572a" />
          <path d="M230 133 L262 145 M242 129 L274 141 M254 124 L286 136" stroke="#f3e2c9" strokeWidth="3" />
          <circle cx="246" cy="149" r="3" fill="#e9a23b" />
          <circle cx="254" cy="151" r="3" fill="#7fae4b" />
          <circle cx="262" cy="149" r="3" fill="#d4573b" />
        </g>
        <g className="stall stall-b">
          <path d="M262 168 L288 158 L314 168 L288 178 Z" fill="#cfae84" />
          <path d="M266 168 L266 178 L288 187 L288 177 Z" fill="#b98e5f" />
          <path d="M288 177 L288 187 L310 178 L310 168 Z" fill="#a67c4f" />
          <path d="M258 156 L286 145 L318 157 L290 168 Z" fill="#3e6f8f" />
          <path d="M266 153 L294 164 M278 148 L306 159" stroke="#e6eef3" strokeWidth="3" />
          <ellipse cx="288" cy="166" rx="9" ry="4" fill="#4a4d57" />
          <path className="steam s1" d="M284 160 q-4 -8 0 -14 q4 -6 0 -12" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path className="steam s2" d="M292 160 q-4 -8 0 -14 q4 -6 0 -12" stroke="#ffffff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>

        {/* 청사초롱 줄 */}
        <path d="M40 30 Q180 62 340 32" stroke="#8a5b3d" strokeWidth="1.2" fill="none" />
        {[
          [80, 38, "#c4572a"],
          [128, 48, "#2f5d8c"],
          [180, 51, "#c4572a"],
          [232, 47, "#2f5d8c"],
          [284, 40, "#c4572a"],
        ].map(([x, y, c], i) => (
          <g key={i} className="lantern" style={{ animationDelay: `${i * 0.35}s` }}>
            <line x1={x as number} y1={(y as number) - 6} x2={x as number} y2={y as number} stroke="#8a5b3d" strokeWidth="1" />
            <rect x={(x as number) - 6} y={y as number} width="12" height="9" rx="3" fill={c as string} />
            <rect x={(x as number) - 6} y={(y as number) + 9} width="12" height="7" rx="3" fill={c === "#c4572a" ? "#2f5d8c" : "#c4572a"} />
            <circle className="glow" cx={x as number} cy={(y as number) + 8} r="9" fill="#ffd38a" opacity="0.18" />
          </g>
        ))}

        {/* 골목을 걷는 사람 */}
        <g className="walker">
          <circle cx="0" cy="-12" r="3.4" fill="#2b2925" />
          <path d="M-3.5 -8 L3.5 -8 L4.5 2 L-4.5 2 Z" fill="#c4572a" />
        </g>

        {/* 바닥 위로 떠오르는 탐색 점 */}
        <g className="pins">
          <circle cx="120" cy="168" r="3" fill="#c4572a" />
          <circle cx="210" cy="182" r="3" fill="#c4572a" />
          <circle cx="250" cy="120" r="3" fill="#c4572a" />
        </g>
      </svg>
    </Scene>
  );
}

const Scene = styled.div`
  width: 100%;
  border-radius: 16px;
  overflow: hidden;

  svg { display: block; width: 100%; height: auto; }

  .lantern { transform-box: fill-box; transform-origin: 50% 0; animation: hms-sway 2.8s ease-in-out infinite; }
  .lantern .glow { animation: hms-glow 2.8s ease-in-out infinite; }
  .window-light { animation: hms-flicker 3.2s ease-in-out infinite; }
  .steam { opacity: 0; animation: hms-steam 2.6s ease-out infinite; }
  .steam.s2 { animation-delay: 1.3s; }
  .walker { offset-path: path("M70 158 L180 116 L300 162"); offset-rotate: 0deg; animation: hms-walk 9s linear infinite; }
  .pins circle { transform-box: fill-box; transform-origin: center; opacity: 0; animation: hms-pin 3.6s ease-out infinite; }
  .pins circle:nth-of-type(2) { animation-delay: 1.2s; }
  .pins circle:nth-of-type(3) { animation-delay: 2.4s; }
  .sun { animation: hms-sun 6s ease-in-out infinite; }
  .pine { transform-box: fill-box; transform-origin: 50% 100%; animation: hms-pine 5s ease-in-out infinite; }
  .stall-a, .stall-b, .hanok { animation: hms-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .stall-a { animation-delay: 0.15s; }
  .stall-b { animation-delay: 0.3s; }

  @keyframes hms-sun { 0%, 100% { opacity: 0.85; } 50% { opacity: 1; transform: translateY(-2px); } }
  @keyframes hms-pine { 0%, 100% { transform: rotate(-1.5deg); } 50% { transform: rotate(1.5deg); } }
  @keyframes hms-sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
  @keyframes hms-glow { 0%, 100% { opacity: 0.12; } 50% { opacity: 0.32; } }
  @keyframes hms-flicker { 0%, 100% { opacity: 0.7; } 45% { opacity: 1; } 60% { opacity: 0.55; } }
  @keyframes hms-steam { 0% { opacity: 0; transform: translateY(4px); } 30% { opacity: 0.8; } 100% { opacity: 0; transform: translateY(-14px); } }
  @keyframes hms-walk { 0% { offset-distance: 0%; } 100% { offset-distance: 100%; } }
  @keyframes hms-pin { 0% { opacity: 0; transform: translateY(6px) scale(0.6); } 25% { opacity: 1; transform: translateY(-4px) scale(1.2); } 60% { opacity: 1; transform: translateY(0) scale(1); } 100% { opacity: 0; } }
  @keyframes hms-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

  @media (prefers-reduced-motion: reduce) {
    .lantern, .lantern .glow, .window-light, .walker, .stall-a, .stall-b, .hanok, .sun, .pine { animation: none; }
    .steam, .pins circle { animation: none; opacity: 0.8; }
    .walker { offset-distance: 45%; }
  }
`;
