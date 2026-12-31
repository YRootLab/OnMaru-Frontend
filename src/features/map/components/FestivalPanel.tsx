'use client';

import styled from '@emotion/styled';
import Image from 'next/image';
import { HugeiconsIcon } from '@hugeicons/react';
import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { meok, surface, typographyRole } from '@/design-system/tokens';
import { useFestivals } from '@/features/journey-curator/public/festivals';
import { openFestival } from '../presentation/openFestival';
import { festivalPeriod } from '../domain/festivalPeriod';
import { useMapStore } from '../hooks/useMapStore';

const Root = styled.section`
  display: flex;
  flex-direction: column;
  height: 100%;
  color: ${meok[900]};
  background: ${surface.light.card};

  [data-theme='dark'] & {
    color: ${meok[100]};
    background: ${surface.dark.card};
  }
`;

const Head = styled.header`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 12px 8px 20px;

  h2 {
    margin: 0;
    font-size: ${typographyRole.body.fontSize};
    font-weight: 700;
  }

  span {
    flex: 1;
    color: ${meok[500]};
    font-size: ${typographyRole.label.fontSize};
  }

  button {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    color: inherit;
  }

  button:hover {
    background: rgba(128, 128, 128, 0.12);
  }
`;

const List = styled.ul`
  flex: 1;
  min-height: 0;
  margin: 0;
  padding: 0 12px 24px;
  overflow-y: auto;
  overscroll-behavior: contain;
  list-style: none;
`;

const Row = styled.button`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 8px;
  border-radius: 14px;
  color: inherit;
  text-align: left;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: rgba(128, 128, 128, 0.1);
  }

  > span:first-of-type {
    position: relative;
    flex: none;
    width: 72px;
    height: 72px;
    border-radius: 10px;
    overflow: hidden;
    background: rgba(128, 128, 128, 0.16);
  }

  > span:last-of-type {
    display: grid;
    gap: 3px;
    min-width: 0;
    font-size: ${typographyRole.label.fontSize};
  }

  strong {
    font-size: ${typographyRole.bodySm.fontSize};
    font-weight: 600;
    line-height: 1.35;
  }

  small {
    overflow: hidden;
    color: ${meok[500]};
    font-size: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-theme='dark'] & small {
    color: ${meok[400]};
  }
`;

const Message = styled.p`
  margin: 0;
  padding: 24px 20px;
  color: ${meok[500]};
  font-size: ${typographyRole.bodySm.fontSize};
`;

/** '전체보기'로 여는 축제 목록. 상세를 닫으면 이 목록으로 돌아온다. */
export default function FestivalPanel() {
  const { data: festivals, loading } = useFestivals();
  const close = () => useMapStore.getState().setFestivalPanelOpen(false);

  return (
    <Root aria-label="축제·기획전 전체 목록">
      <Head>
        <h2>축제·기획전</h2>
        <span>{festivals.length > 0 && `${festivals.length}곳`}</span>
        <button type="button" onClick={close} aria-label="축제 목록 닫기">
          <HugeiconsIcon icon={Cancel01Icon} size={20} strokeWidth={2} />
        </button>
      </Head>
      {festivals.length === 0 ? (
        <Message role="status">{loading ? '축제를 불러오고 있어요.' : '지금 열리는 축제가 없어요.'}</Message>
      ) : (
        <List>
          {festivals.map((item) => {
            const period = festivalPeriod(item.eventStart, item.eventEnd);
            return (
              <li key={item.id}>
                <Row type="button" onClick={() => openFestival(item)}>
                  <span>
                    {item.image && (
                      <Image src={item.image} alt="" fill sizes="72px" style={{ objectFit: 'cover' }} unoptimized />
                    )}
                  </span>
                  <span>
                    <strong>{item.name}</strong>
                    {period && period.label}
                    <small>{item.addr}</small>
                  </span>
                </Row>
              </li>
            );
          })}
        </List>
      )}
    </Root>
  );
}
