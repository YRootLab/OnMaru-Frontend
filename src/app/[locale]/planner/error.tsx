'use client';
export default function PlannerError({ retry }: { retry: () => void }) {
  return (
    <main>
      <h1>일정을 열 수 없어요</h1>
      <button onClick={retry}>다시 시도</button>
    </main>
  );
}
