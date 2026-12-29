import styled from '@emotion/styled';
import { SkeletonBlock } from '@/shared/components/SkeletonBlock';
import { placeRowGap, placeRowPadding, placeThumbnail } from './placeRowStyles';

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${placeRowGap};
  padding: ${placeRowPadding};
`;
const Thumb = styled(SkeletonBlock)`
  ${placeThumbnail}
`;
const Copy = styled.div`
  display: grid;
  gap: 7px;
  flex: 1;
`;

export default function PlaceListSkeleton() {
  return (
    <div aria-busy="true" aria-label="장소 목록을 불러오는 중이에요" style={{ paddingBottom: 24 }}>
      {Array.from({ length: 6 }, (_, index) => (
        <Row key={index} aria-hidden="true">
          <Thumb />
          <Copy>
            <SkeletonBlock style={{ width: index % 2 ? '52%' : '68%', height: 17 }} />
            <SkeletonBlock style={{ width: 64, height: 20 }} />
            <SkeletonBlock style={{ width: 48, height: 13 }} />
          </Copy>
          <SkeletonBlock style={{ width: 16, height: 18, alignSelf: 'flex-start', margin: 6 }} />
        </Row>
      ))}
    </div>
  );
}
