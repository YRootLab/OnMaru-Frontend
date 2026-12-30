import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import styled from "@emotion/styled";

/** 실제 장소 사진이 아닌 탐색 장면. 배경과 온이를 분리해 캐릭터만 움직인다. */
export default function HanokMarketScene({ finished = false, stage }: { finished?: boolean; stage?: string } = {}) {
  const reduce = useReducedMotion();
  const animate = !finished && !reduce;
  const lead = !stage || stage === "INTERPRETING" ? "listener"
    : stage === "GENERATING" || stage === "VALIDATING" ? "guide" : "scout";
  return (
    <Scene
      data-finished={finished}
      data-lead={lead}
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
          <Image src={animate ? "/images/journey/listen_no_bg-motion.webp" : "/images/journey/oni-listen_no_bg.webp"} alt="" width={127} height={190} unoptimized />
        </span>
        <span className="friend guide" aria-hidden="true">
          <Image src={animate ? "/images/journey/holding-motion.webp" : "/images/journey/oni-holding.webp"} alt="" width={251} height={190} unoptimized />
        </span>
      </>}
      <span className="oni" aria-hidden="true">
        <Image
          src={animate ? "/images/journey/search-motion.webp" : "/images/journey/oni-search-cutout.webp"}
          alt=""
          unoptimized
          priority
          width={180}
          height={240}
          sizes="70px"
        />
      </span>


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
  .listener { left: 17%; height: 38%; }
  .guide { right: 4%; height: 43%; }
  .friend img { width: auto; height: 100%; display: block; }
  &[data-finished="false"] .oni {
    width: 36%;
    height: 61%;
    left: 32%;
    bottom: 9%;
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
  .guide { transition: filter 650ms ease; }
  &[data-lead="guide"] .guide { filter: drop-shadow(-6px -2px 7px #ffd895); }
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
