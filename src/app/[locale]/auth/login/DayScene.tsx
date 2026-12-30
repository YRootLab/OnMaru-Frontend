import s from './Login.module.css';

const moments = [
  {
    time: '09:00',
    feature: 'AI 여정 탐색',
    title: '오늘은 어느 골목으로 갈까요?',
    copy: '원하는 분위기를 말하면 온이가 어울리는 한옥과 산책길을 찾아줘요.',
    sky: '#c4deda',
    horizon: '#fff2cf',
    sun: '#ff9050',
    x: 188,
    y: 92,
    oni: 'search-cutout',
  },
  {
    time: '14:00',
    feature: '소리마루',
    title: '처마 아래 잠시 귀 기울여요',
    copy: '마루에 앉아 눈앞의 한옥에 얽힌 이야기를 오디오 해설로 들어보세요.',
    sky: '#9dcce9',
    horizon: '#fbf5dd',
    sun: '#fff6c4',
    x: 358,
    y: 64,
    oni: 'listen_no_bg',
  },
  {
    time: '20:00',
    feature: '여행 일기',
    title: '오늘 걸은 길을 한 장의 그림으로',
    copy: '여행 플래너에 저장한 일정으로 나만의 AI 그림일기를 만들어 보세요.',
    sky: '#182844',
    horizon: '#937389',
    sun: '#fff3c5',
    x: 465,
    y: 83,
    oni: 'holding',
  },
];

export default function DayScene({ index, select }: { index: number; select: (i: number) => void }) {
  const scene = moments[index];
  const night = index === 2;
  return (
    <div className={s.scene}>
      <div className={s.land}>
        <svg viewBox="0 0 640 360" aria-hidden="true">
          <defs>
            <linearGradient id="skyDay" x2="0" y2="1">
              <stop stopColor={scene.sky} />
              <stop offset=".72" stopColor={scene.horizon} />
            </linearGradient>
            <pattern id="lattice" width="7" height="12" patternUnits="userSpaceOnUse">
              <rect width="7" height="12" fill={night ? '#ffd37e' : '#f6edd6'} />
              <path d="M0 12V0H7" stroke="#936e4e" strokeWidth="1.4" />
            </pattern>
            <g id="pineDay">
              <path d="M0 0q5-18-4-45l6-36 3 15 17-12-17 19-3 15 14-8-12 12 4 40zM0-33l-22-18 24 12" fill="#574a3e" />
              <path
                fill="currentColor"
                d="M-42-47q-6-9 10-12 1-11 16-9 12 0 14 12 12 3 10 8zM1-73q-10-10 9-16 8-13 23-4 9 2 10 11 13 2 12 9zM6-45q-3-10 10-12 8-14 22-5 9 1 10 8 10 2 8 8z"
              />
            </g>
            <g id="houseDay">
              <path fill="#a69e8b" d="M-9 0h294v9H-9z" />
              <path fill="#eee2c8" d="M0-95h276V0H0z" />
              {[0, 1, 2, 3].map((n) => (
                <g key={n} transform={`translate(${n * 69} 0)`}>
                  <rect x="8" y="-73" width="54" height="65" fill="url(#lattice)" stroke="#825a40" strokeWidth="3" />
                  <path d="M35-73V-8M8-28H62M8-61H62" stroke="#866343" strokeWidth="2" />
                  <path d="M0-96V0" stroke="#704936" strokeWidth="7" />
                </g>
              ))}
              <path stroke="#704936" strokeWidth="7" d="M276-96V0M0-5H276M0-83H276" />
              <path fill="#473c37" d="M-22-98Q138-75 298-98L287-83Q138-64-11-83Z" />
              <path fill="#303c43" d="M-46-119Q10-103 53-150Q138-143 223-150Q266-103 322-119L304-96Q138-68-28-96Z" />
              {Array.from({ length: 31 }, (_, i) => {
                const x = i - 15;
                return (
                  <path
                    key={i}
                    d={`M${138 + x * 5.6} ${-147 - x * x * 0.02} L${138 + x * 10.8} ${-84 - x * x * 0.065}`}
                    stroke="#69777a"
                    strokeWidth="1.6"
                  />
                );
              })}
              <path
                d="M-43-115Q138-68 319-115M48-151Q138-142 228-151"
                fill="none"
                stroke="#1e2a32"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path d="M-36-107Q138-66 312-107" fill="none" stroke="#e5dfcf" strokeWidth="2" />
            </g>
          </defs>
          <rect width="640" height="360" fill="url(#skyDay)" />
          <circle cx={scene.x} cy={scene.y} r={night ? 24 : 34} fill={scene.sun} />
          {night ? (
            Array.from({ length: 29 }, (_, i) => (
              <circle key={i} cx={(i * 131) % 637} cy={(i * 47) % 147} r={i % 3 === 0 ? 1.5 : 0.8} fill="#fff9de" />
            ))
          ) : (
            <path
              d="M236 74q7 0 11 6 4-8 12-9m7-15q5 0 8 4 3-6 10-6m-7 25q5 0 8 4 3-6 9-6"
              stroke="#49595c"
              strokeWidth="2"
              fill="none"
            />
          )}
          <g opacity={night ? 0.38 : 1}>
            <path
              fill="#a2b7a8"
              d="M0 124 45 92 92 130 110 125 194 177 292 114 311 124 366 97 443 167 519 124 533 130 640 59V360H0Z"
            />
            <path fill="#73978a" d="M0 132Q59 115 159 189L235 151 316 203 436 135 510 171 640 110V360H0Z" />
            <path fill="#466e66" d="M0 192Q57 137 217 226Q370 256 493 200L640 139V360H0Z" />
            <use href="#houseDay" transform="translate(23 268) scale(.55)" />
            <use href="#pineDay" transform="translate(551 256) scale(1.53)" color="#31554c" />
            <path fill="#d7c49e" d="M0 257Q290 237 640 261V360H0Z" />
            <path d="M427 256Q325 273 250 293T193 360H382Q218 326 427 256" fill="#f4e6ca" />
          </g>
          <use href="#houseDay" transform="translate(247 262) scale(.91)" />
          <use href="#pineDay" transform="translate(76 306) scale(2.1)" color="#254c45" />
          <use href="#pineDay" transform="translate(627 300) scale(1.25)" color="#233f3c" />
          <path
            fill="#36594d"
            d="M0 279Q48 261 82 299Q150 288 194 360H0ZM640 267Q610 264 596 300Q519 295 480 360H640Z"
          />
          <path
            fill={night ? '#293e43' : '#829350'}
            d="M0 326Q31 306 56 326Q97 306 138 360H0ZM640 318Q600 300 554 360H640Z"
          />
        </svg>
        <img key={scene.oni} className={s.oni} src={`/images/journey/oni-${scene.oni}.webp`} alt="" />
      </div>
      <div className={s.line} role="group" aria-label="온마루에서 보내는 하루">
        {moments.map((m, i) => (
          <button type="button" key={m.time} aria-pressed={index === i} onClick={() => select(i)}>
            <span>{m.time}</span>
            {m.feature}
          </button>
        ))}
      </div>
      <div className={s.story} aria-live="polite">
        <h2>{scene.title}</h2>
        <p>{scene.copy}</p>
      </div>
    </div>
  );
}
