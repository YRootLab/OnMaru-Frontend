import Image from "next/image";
import styled from "@emotion/styled";

/** 실제 장소 사진이 아닌 탐색 장면. 배경과 온이를 분리해 캐릭터만 움직인다. */
export default function HanokMarketScene() {
  return (
    <Scene
      role="img"
      aria-label="온이가 한옥 골목과 전통시장을 둘러보며 여정을 준비하는 그림"
    >
      <Image
        src="/images/journey/oni-exploring-hanok-market.webp"
        alt=""
        fill
        sizes="(max-width: 560px) 370px, 280px"
        priority
        className="background"
      />
      <span className="oni" aria-hidden="true">
        <Image
          src="/images/journey/oni-search-cutout.webp"
          alt=""
          width={180}
          height={240}
          sizes="70px"
        />
      </span>
      <span className="focus focus-hanok" aria-hidden="true" />
      <span className="focus focus-market" aria-hidden="true" />
    </Scene>
  );
}

const Scene = styled.div`
  position: relative;
  width: 100%;
  aspect-ratio: 3 / 2;
  overflow: hidden;
  border-radius: 14px;
  background: #f4f5f4;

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
    animation: oni-explore 8s ease-in-out infinite;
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
    animation: oni-steps 8s ease-in-out infinite;
  }

  .focus {
    position: absolute;
    width: 14px;
    height: 14px;
    border: 1px solid rgba(255, 255, 255, 0.95);
    border-radius: 50%;
    background: #f56434;
    box-shadow:
      0 0 0 5px rgba(245, 100, 52, 0.18),
      0 2px 6px rgba(27, 28, 30, 0.2);
    opacity: 0;
    animation: explore-find 5.2s ease-in-out infinite;
  }
  .focus-hanok {
    left: 27%;
    top: 45%;
  }
  .focus-market {
    right: 19%;
    top: 38%;
    animation-delay: 2.6s;
  }

  @keyframes oni-explore {
    0%,
    100% {
      transform: translate(-22px, 2px) rotate(-3deg);
    }
    18% {
      transform: translate(-12px, -3px) rotate(1deg);
    }
    28%,
    38% {
      transform: translate(-8px, 0) rotate(-2deg);
    }
    53% {
      transform: translate(9px, -3px) rotate(2deg);
    }
    65%,
    75% {
      transform: translate(20px, 0) rotate(3deg);
    }
    88% {
      transform: translate(-2px, -2px) rotate(-1deg);
    }
  }
  @keyframes oni-steps {
    0%,
    18%,
    28%,
    38%,
    53%,
    65%,
    75%,
    88%,
    100% {
      transform: rotate(0);
    }
    8%,
    47%,
    84% {
      transform: rotate(-5deg) translateY(-3px);
    }
    13%,
    58%,
    92% {
      transform: rotate(4deg) translateY(-2px);
    }
  }
  @keyframes explore-find {
    0%,
    8%,
    80%,
    100% {
      opacity: 0;
      transform: scale(0.5);
    }
    20%,
    55% {
      opacity: 1;
      transform: scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .oni,
    .oni img,
    .focus {
      animation: none;
    }
    .focus {
      opacity: 1;
    }
  }
`;
