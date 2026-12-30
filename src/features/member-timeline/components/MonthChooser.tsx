import { useRef, useState } from 'react';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { ChevronLeftIcon, ChevronRightIcon, ArrowDown01Icon } from '@hugeicons/core-free-icons';

const Trigger = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  min-height: 44px;
  border: 1px solid #8883;
  border-radius: 12px;
  background: transparent;
  color: var(--color-text-primary);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
`;

const Picker = styled.dialog`
  margin: auto;
  padding: 20px;
  width: min(340px, 94vw);
  border: 1px solid #8882;
  border-radius: 20px;
  background: var(--color-bg-card);
  color: var(--color-text-primary);
  box-shadow: 0 16px 60px #12161920;
  &::backdrop {
    background: #161b2433;
  }
  header,
  footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  header {
    font-size: 20px;
  }
  section {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    margin: 16px 0 20px;
  }
  footer {
    border-top: 1px solid #8883;
    padding-top: 10px;
  }
  button {
    display: grid;
    place-items: center;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: 600;
    font-size: 14px;
    min-height: 44px;
    min-width: 44px;
    border-radius: 12px;
    cursor: pointer;
    &:hover {
      background: #ff893c22;
    }
    &[aria-pressed='true'] {
      background: #ff893c;
      color: #202020;
    }
    &:focus-visible {
      outline: 2px solid currentColor;
    }
  }
`;

export function MonthChooser({
  value,
  today,
  onChange,
}: {
  value: string;
  today: string;
  onChange: (month: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [year, setYear] = useState(Number(value.slice(0, 4)));
  function select(month: string) {
    onChange(month);
    dialog.current?.close();
  }
  return (
    <>
      <Trigger
        type="button"
        aria-haspopup="dialog"
        aria-label={`타임라인 월 선택, ${value}`}
        onClick={() => {
          setYear(Number(value.slice(0, 4)));
          dialog.current?.showModal();
        }}
      >
        {value.slice(0, 4)}년 {Number(value.slice(5))}월 <HugeiconsIcon icon={ArrowDown01Icon} size={16} />
      </Trigger>
      <Picker ref={dialog} aria-label="월간 기록 선택">
        <header>
          <button type="button" aria-label="이전 연도" disabled={year <= 1} onClick={() => setYear(year - 1)}>
            <HugeiconsIcon icon={ChevronLeftIcon} size={18} />
          </button>
          <strong aria-live="polite">{year}년</strong>
          <button type="button" aria-label="다음 연도" disabled={year >= 9999} onClick={() => setYear(year + 1)}>
            <HugeiconsIcon icon={ChevronRightIcon} size={18} />
          </button>
        </header>
        <section>
          {Array.from({ length: 12 }, (_, i) => {
            const month = String(year).padStart(4, '0') + '-' + String(i + 1).padStart(2, '0');
            return (
              <button type="button" key={month} aria-pressed={value === month} onClick={() => select(month)}>
                {i + 1}월
              </button>
            );
          })}
        </section>
        <footer>
          <button type="button" onClick={() => select(today)}>
            이번 달
          </button>
          <button type="button" onClick={() => dialog.current?.close()}>
            닫기
          </button>
        </footer>
      </Picker>
    </>
  );
}
