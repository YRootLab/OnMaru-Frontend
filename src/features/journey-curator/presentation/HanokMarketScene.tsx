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
    animation: oni-explore 6s ease-in-out infinite;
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
    animation: oni-steps 6s ease-in-out infinite;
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
  @keyframes oni-explore {
    0%, 8%, 92%, 100% { transform: translateX(-20px); }
    34%, 66% { transform: translateX(18px); }
  }
  @keyframes oni-steps {
    0%, 8%, 21%, 34%, 64%, 79%, 92%, 100% { transform: none; }
    14%, 73% { transform: translateY(-4px) rotate(-4deg); }
    27%, 86% { transform: translateY(-4px) rotate(4deg); }
    42%, 47% { transform: rotate(7deg) scale(.99,.96); }
    52% { transform: translateY(-6px) rotate(-2deg); }
    57% { transform: scale(1.03,.97); }
  }
  @keyframes oni-discovery {
    0%, 47%, 64%, 100% { opacity: 0; transform: scale(.3); }
    52% { opacity: 1; transform: translateY(-4px) scale(1.1); }
    59% { opacity: .95; transform: translateY(-8px) scale(.85); }
  }
  @media (prefers-reduced-motion: reduce) {
    .oni, .oni img, .oni::before { animation: none; }
  }
`;
