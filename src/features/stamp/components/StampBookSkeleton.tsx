'use client';

import styled from '@emotion/styled';

const shimmer = `
  background: linear-gradient(90deg, #e5e5e3 25%, #f5f5f4 50%, #e5e5e3 75%);
  background-size: 200% 100%;
  animation: stamp-skeleton-shimmer 1.6s ease-in-out infinite;

  @keyframes stamp-skeleton-shimmer {
    to { background-position: -200% 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Root = styled.div`
  width: 100%;
  min-height: 940px;
  background: #ffffff;
`;

const Nav = styled.div`
  height: 64px;
  border-bottom: 1px solid #e4e9e8;
`;

const Layout = styled.div`
  width: min(100%, 1320px);
  min-height: 876px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(340px, 444px) minmax(0, 876px);

  @media (max-width: 1120px) {
    grid-template-columns: 1fr;
  }
`;

const Sidebar = styled.div`
  padding: 47px 36px 48px;
  border-right: 1px solid #e4e9e8;

  @media (max-width: 1120px) {
    border-right: 0;
    border-bottom: 1px solid #e4e9e8;
  }
`;

const Main = styled.div`
  padding: 38px;

  @media (max-width: 720px) {
    padding: 24px 16px 40px;
  }
`;

const Line = styled.div<{ $width: string; $height: number; $marginTop?: number }>`
  width: ${({ $width }) => $width};
  height: ${({ $height }) => $height}px;
  margin-top: ${({ $marginTop = 0 }) => $marginTop}px;
  border-radius: 7px;
  ${shimmer}
`;

const Segments = styled.div`
  margin-top: 26px;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 5px;
`;

const Segment = styled.div`
  height: 8px;
  border-radius: 4px;
  background: #e5e5e3;
`;

const Gift = styled.div`
  height: 190px;
  margin-top: 84px;
  border-radius: 14px;
  ${shimmer}
`;

const Button = styled.div`
  height: 52px;
  margin-top: 35px;
  border-radius: 13px;
  ${shimmer}
`;

const Hero = styled.div`
  width: 100%;
  aspect-ratio: 800 / 305;
  min-height: 260px;
  border-radius: 22px;
  ${shimmer}
`;

const SectionRule = styled.div`
  height: 57px;
  margin-top: 35px;
  border-bottom: 1px solid #e4e9e8;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, minmax(112px, 1fr));
  justify-items: center;
  gap: 17px 2px;
  padding-top: 15px;

  @media (max-width: 820px) {
    grid-template-columns: repeat(4, minmax(112px, 1fr));
  }

  @media (max-width: 560px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const Card = styled.div`
  width: 132px;
  min-height: 176px;
  padding-top: 9px;
  display: grid;
  justify-items: center;
  align-content: start;
`;

const Seal = styled.div`
  width: 86px;
  height: 86px;
  border-radius: 50%;
  ${shimmer}
`;

export default function StampBookSkeleton() {
  return (
    <Root aria-label="수결첩을 불러오는 중" aria-busy="true">
      <Nav />
      <Layout>
        <Sidebar>
          <Line $width="180px" $height={49} />
          <Line $width="270px" $height={25} $marginTop={4} />
          <Line $width="160px" $height={55} $marginTop={48} />
          <Segments>{Array.from({ length: 12 }, (_, index) => <Segment key={index} />)}</Segments>
          <Line $width="100px" $height={30} $marginTop={23} />
          <Line $width="100%" $height={52} $marginTop={15} />
          <Gift />
          <Button />
        </Sidebar>
        <Main>
          <Hero />
          <SectionRule />
          <Grid>
            {Array.from({ length: 12 }, (_, index) => (
              <Card key={index}>
                <Seal />
                <Line $width="58px" $height={23} $marginTop={12} />
                <Line $width="54px" $height={20} $marginTop={4} />
              </Card>
            ))}
          </Grid>
        </Main>
      </Layout>
    </Root>
  );
}
