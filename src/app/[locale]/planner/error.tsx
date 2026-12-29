'use client';

export default function PlannerError({ retry }: { retry: () => void }) {
  return <main className="mx-auto max-w-4xl space-y-4 px-6 py-10">
    <h1 className="text-3xl font-semibold">Trip planner</h1>
    <p role="alert">The planner could not display this response.</p>
    <button type="button" onClick={retry}>Reload planner</button>
  </main>;
}
