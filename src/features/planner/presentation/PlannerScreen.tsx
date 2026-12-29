'use client';

import { useState, type FormEvent } from 'react';
import type { Place, Planner, Trip } from '../application/planner';
import { useCatalog, useSchedule, useTrips, useVisitDraft } from './usePlanner';

const time = (minutes: number) =>
  String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');

function Catalog({ api, query, number, next, select }: {
  api: Planner; query: string; number: number; next: () => void; select: (place: Place) => void;
}) {
  const { result, error } = useCatalog(api, query, number);
  if (error) return <p role="alert">{error}</p>;
  if (!result) return <p role="status">Searching…</p>;
  return <>
    {result.coverage === 'UNSUPPORTED' ? <p>This region is unsupported.</p> :
      result.items.length === 0 ? <p>No matching places.</p> : <ul>{result.items.map(place =>
        <li key={place.placeId}><button type="button" onClick={() => select(place)}>{place.name} · {place.address}</button></li>)}</ul>}
    {result.hasMore && (number < 3 ? <button type="button" onClick={next}>Next results</button> : <p>Narrow your search to see more places.</p>)}
  </>;
}

function Schedule({ api, trip, anchor, chooseDay }: {
  api: Planner; trip: Trip; anchor?: string; chooseDay: (id: string) => void;
}) {
  const { page, error, ready, refresh } = useSchedule(api, trip, anchor);
  const draft = useVisitDraft(api, trip.planId, refresh);
  const [search, setSearch] = useState({ query: '', number: 1, run: 0 });
  const [place, setPlace] = useState<Place>();
  const [stay, setStay] = useState('30');
  const [start, setStart] = useState('');
  const day = page?.days.find(entry => entry.dayId === anchor) ?? page?.days[0];
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get('query') ?? '').trim();
    if (query) setSearch(previous => ({ query, number: 1, run: previous.run + 1 }));
  }
  function preview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || !page || !day || !place) return;
    const [hour, minute] = start.split(':').map(Number);
    void draft.preview(page, day, place, Number(stay), start ? hour * 60 + minute : null);
  }
  const snapshot = draft.pending;
  return <section className="space-y-4">
    <h2 className="text-2xl font-semibold">{trip.title}</h2>
    {error && <p role="alert">{error}</p>}
    {!page && !error && <p role="status">Loading schedule…</p>}
    {page && <>
      <p role="status">{ready ? 'Live editing connected' : 'Schedule open · live editing unavailable'}</p>
      <nav aria-label="Trip dates" className="flex flex-wrap gap-3">{page.summary.map(date =>
        <button key={date.dayId} type="button" aria-pressed={day?.dayId === date.dayId}
          disabled={draft.busy || draft.uncertain} onClick={() => chooseDay(date.dayId)}>{date.date}</button>)}</nav>
      {day && <section className="space-y-3">
        <h3 className="text-lg font-semibold">{day.date}</h3>
        {day.stops.length ? <ol className="list-decimal pl-6">{day.stops.map(stop =>
          <li key={stop.stopId}>{time(stop.arrivalMin)} {stop.name}</li>)}</ol> : <p>No visits scheduled.</p>}
        <form onSubmit={submit} className="flex flex-wrap gap-3">
          <label>Place name <input className="border px-2" name="query" required maxLength={80} /></label>
          <button type="submit">Search places</button>
        </form>
        {search.query && <Catalog key={search.run + ':' + search.number} api={api} query={search.query}
          number={search.number} next={() => setSearch({ ...search, number: search.number + 1 })}
          select={setPlace} />}
        {place && <form onSubmit={preview} className="flex flex-wrap gap-3">
          <strong>{place.name}</strong>
          <label>Minutes <input className="border px-2" type="number" min={1} max={1440} required
            value={stay} onChange={event => setStay(event.target.value)} /></label>
          <label>Fixed arrival <input className="border px-2" type="time" value={start}
            onChange={event => setStart(event.target.value)} /></label>
          <button type="submit" disabled={!ready || draft.busy || draft.uncertain}>Preview visit</button>
        </form>}
        {snapshot && <section className="space-y-2" aria-label="Visit preview">
          <h4>Visit preview</h4>
          {snapshot.preview.days.map(projected => <ol key={projected.dayId}>{projected.visits.map(visit =>
            <li key={visit.visitKey}>{time(visit.arrivalMin)}–{time(visit.departureMin)} {day.stops.find(stop =>
              stop.stopId === visit.visitKey)?.name ?? snapshot.placeName}</li>)}</ol>)}
          {draft.uncertain && <p>Save result is unknown. Retry the original request to check it.</p>}
          <button type="button" disabled={!ready || draft.busy ||
            (!draft.uncertain && page.meta.planRevision !== snapshot.command.baseRevision)}
            onClick={() => void draft.save()}>{draft.uncertain ? 'Retry same save' : 'Confirm save'}</button>
          {!draft.uncertain && page.meta.planRevision !== snapshot.command.baseRevision && <p>Preview again to use the latest schedule.</p>}
        </section>}
        {draft.error && <p role="alert">{draft.error}</p>}
      </section>}
    </>}
  </section>;
}

function TripList({ api, cursor, select, next, loginHref }: {
  api: Planner; cursor?: string; select: (trip: Trip) => void; next: (cursor: string) => void; loginHref: string;
}) {
  const { result, error } = useTrips(api, cursor);
  if (error) return <><p role="alert">{error}</p><a href={loginHref}>Sign in</a></>;
  if (!result) return <p role="status">Loading your plans…</p>;
  return <>{result.items.length ? <ul className="space-y-2">{result.items.map(trip =>
    <li key={trip.planId}><button type="button" onClick={() => select(trip)}>
      {trip.title} · {trip.startDate}–{trip.endDate}
    </button></li>)}</ul> : <p>No trips found.</p>}
    {result.nextCursor && <button type="button" onClick={() => next(result.nextCursor!)}>Next plans</button>}
  </>;
}

export function PlannerScreen({ api, loginHref }: { api: Planner; loginHref: string }) {
  const [cursor, setCursor] = useState<string>();
  const [trip, setTrip] = useState<Trip>();
  const [anchor, setAnchor] = useState<string>();
  return <main className="mx-auto min-h-screen max-w-4xl space-y-6 bg-[#f8f8f7] px-6 py-10 text-neutral-900">
    <h1 className="text-3xl font-semibold">Trip planner</h1>
    {trip ? <>
      <button type="button" onClick={() => { setTrip(undefined); setAnchor(undefined); }}>Back to my plans</button>
      <Schedule key={trip.planId + ':' + (anchor ?? '')} api={api} trip={trip} anchor={anchor} chooseDay={setAnchor} />
    </> : <>
      <h2 className="text-xl font-semibold">My plans</h2>
      {cursor && <button type="button" onClick={() => setCursor(undefined)}>First page</button>}
      <TripList key={cursor ?? ''} api={api} cursor={cursor} select={setTrip} next={setCursor} loginHref={loginHref} />
    </>}
  </main>;
}
