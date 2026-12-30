import Image from "next/image";
import JourneySnow from "./JourneySnow";
import styled from "@emotion/styled";

/** 실제 장소 사진이 아닌 탐색 장면. 배경과 온이를 분리해 캐릭터만 움직인다. */
export default function HanokMarketScene({ finished = false, stage }: { finished?: boolean; stage?: string } = {}) {
  const lead = !stage || stage === "INTERPRETING" ? "listener"
    : stage === "GENERATING" || stage === "VALIDATING" ? "guide" : "scout";
  return (
    <Scene
      data-finished={finished}
      data-lead={lead}
      data-stage={stage ?? "INTERPRETING"}
      role="img"
      aria-label="온이가 한옥 골목과 전통시장을 둘러보며 여정을 준비하는 그림"
    >
      <Image
        src="/images/journey/oni-exploring-hanok-market.webp"
        alt=""
        fill
        sizes="(max-width: 560px) 370px, 280px"
        unoptimized
        priority
        className="background"
      />
      {!finished && <>
        <span className="friend listener" aria-hidden="true">
          <Image src="/images/journey/oni-listen_no_bg.webp" alt="" width={127} height={190} unoptimized />
        </span>
        <span className="friend guide" aria-hidden="true">
          <Image src="/images/journey/oni-holding.webp" alt="" width={251} height={190} unoptimized />
        </span>
      </>}
      <span className="oni" aria-hidden="true">
        <Image
          src="/images/journey/oni-search-cutout.webp"
          alt=""
          unoptimized
          priority
          width={180}
          height={240}
          sizes="70px"
        />
      </span>

      {!finished && <JourneySnow />}
    </Scene>
  );
}

const Scene = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  border-radius: 14px;
  background: radial-gradient(circle at 60% 45%, #fff9dc, #ffe4ce);
  &[data-finished="true"] .oni, &[data-finished="true"] .oni img,
  &[data-finished="true"] .oni::before { animation: none; }
  &[data-finished="true"] .oni::before { opacity: 1; }

  .friend {
    position: absolute;
    bottom: 9%;
    height: 35%;
    z-index: 2;
    transform-origin: bottom center;
    filter: drop-shadow(0 3px 2px #4c302746);
  }
  .listener { left: 19%; }
  .guide { right: 6%; height: 40%; }
  .friend img { width: auto; height: 100%; display: block; }
  &[data-finished="false"] .oni {
    width: 26%;
    height: 54%;
    left: 37%;
    bottom: 12%;
  }
  &[data-finished="false"] .oni::before { animation: none; }
  &[data-finished="false"][data-lead="scout"] .oni::before,
  &[data-lead="listener"] .listener::before,
  &[data-lead="guide"] .guide::before {
    content: "";
    position: absolute;
    top: -12px;
    right: 12%;
    width: 13px;
    height: 16px;
    background: #fff7b5;
    opacity: 1;
    clip-path: polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);
    animation: oni-discovery 2.8s ease-out infinite;
  }
  @media (prefers-reduced-motion: no-preference) {
    &[data-stage="INTERPRETING"] .listener { animation: listen 1.65s ease-in-out infinite; }
    &[data-stage="RETRIEVING"] .oni img { animation: oni-steps 1.9s ease-in-out infinite; }
    &[data-stage="SELECTING_EVIDENCE"] .oni img { animation: inspect 1.55s ease-in-out infinite; }
    &[data-stage="SELECTING_EVIDENCE"] .listener { animation: listen 1.55s .22s ease-in-out infinite; }
    &[data-stage="GENERATING"] .guide { animation: light 1.7s ease-in-out infinite; }
    &[data-stage="VALIDATING"] .friend,
    &[data-stage="VALIDATING"] .oni img { animation: nod 1.55s ease-in-out infinite; }
    &[data-stage="VALIDATING"] .oni img { animation-delay: .16s; }
    &[data-stage="VALIDATING"] .guide { animation-delay: .32s; }

  }
  @keyframes inspect {
    0%, 100% { transform: none; }
    32%, 58% { transform: rotate(-9deg) scale(1.04,.9); }
  }
  @keyframes nod {
    0%, 50%, 100% { transform: none; }
    24% { transform: scale(1.02,.91); }
  }
  @keyframes listen {
    0%, 70%, 100% { transform: none; }
    28%, 46% { transform: rotate(10deg) scaleY(.95); }
  }
  @keyframes light {
    50% { filter: drop-shadow(-8px -4px 8px #ffd384); transform: rotate(-7deg); }
  }
  .background {
    object-fit: cover;
    object-position: 50% 52%;
  }

  .oni {
    position: absolute;
    z-index: 1;
    left: calc(50% - 35px);
    bottom: 11%;
    width: 70px;
    height: 94px;
    transform-origin: 50% 100%;

  }
  .oni::after {
    content: "";
    position: absolute;
    left: 18%;
    right: 18%;
    bottom: 2px;
    height: 10px;
    border-radius: 50%;
    background: rgba(48, 42, 40, 0.15);
    filter: blur(5px);
    z-index: -1;
  }
  .oni img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    transform-origin: 50% 90%;

  }

  .oni::before {
    content: "";
    position: absolute;
    right: -3px;
    top: 4px;
    width: 17px;
    height: 20px;
    background: #fff4af;
    clip-path: polygon(50% 0, 63% 36%, 100% 50%, 63% 63%, 50% 100%, 37% 63%, 0 50%, 37% 36%);
    opacity: 0;
    animation: oni-discovery 6s ease-out infinite;
  }
  @keyframes oni-steps {
    0%, 10%, 56%, 88%, 100% { transform: none; }
    23%, 33% { transform: rotate(-4deg) scaleY(.97); }
    41%, 46% { transform: rotate(-5deg) scaleY(.95); }
    70%, 76% { transform: rotate(3deg) scaleY(.98); }
  }
  @keyframes oni-discovery {
    0%, 55%, 100% { opacity: 0; transform: scale(.3); }
    17% { opacity: 1; transform: translateY(-4px) scale(1.1); }
    36% { opacity: .95; transform: translateY(-8px) scale(.85); }
  }
  @media (prefers-reduced-motion: reduce) {
    .oni, .oni img, .oni::before, .friend::before { animation: none !important; }
  }
`;
