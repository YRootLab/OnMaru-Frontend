import Image from 'next/image';
import styled from '@emotion/styled';

/** 온이가 한옥 골목과 시장을 둘러보는 상징적 장면. 실제 검색 결과 사진은 아니다. */
export default function HanokMarketScene() {
  return (
    <Scene role="img" aria-label="온이가 한옥 골목과 전통시장을 둘러보며 여정을 준비하는 그림">
      <Image
        src="/images/journey/oni-exploring-hanok-market.webp"
        alt=""
        fill
        sizes="(max-width: 560px) 370px, 280px"
        priority
      />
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

  img {
    object-fit: cover;
    object-position: 50% 52%;
    animation: explore-scene 9s ease-in-out infinite alternate;
  }

  .focus {
    position: absolute;
    width: 14px;
    height: 14px;
    border: 1px solid rgba(255, 255, 255, .95);
    border-radius: 50%;
    background: #f56434;
    box-shadow: 0 0 0 5px rgba(245, 100, 52, .18), 0 2px 6px rgba(27, 28, 30, .2);
    opacity: 0;
    animation: explore-find 5.2s ease-in-out infinite;
  }
  .focus-hanok { left: 27%; top: 45%; }
  .focus-market { right: 19%; top: 38%; animation-delay: 2.6s; }

  @keyframes explore-scene {
    from { transform: scale(1); }
    to { transform: scale(1.055); }
  }
  @keyframes explore-find {
    0%, 8%, 80%, 100% { opacity: 0; transform: scale(.5); }
    20%, 55% { opacity: 1; transform: scale(1); }
  }

  @media (prefers-reduced-motion: reduce) {
    img, .focus { animation: none; }
    .focus { opacity: 1; }
  }
`;
