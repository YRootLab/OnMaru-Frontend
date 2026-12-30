import { useState, useRef } from 'react';
import {
  appendVisit,
  editVisit,
  type LeaseProof,
  type VisitInput,
  type Command,
  type Page,
  type NewVisit,
  type Planner,
  type Preview,
} from '../application/planner';
import { status } from './plannerStatus';

export function useVisitDraft(api: Planner, id: string, refresh: (revision?: number) => void) {
  const [pending, setPending] = useState<{ command: Command; preview: Preview; placeName: string }>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const locked = useRef(false);
  async function preview(
    page: Page,
    day: Page['days'][number],
    place: NewVisit | Page['days'][number]['stops'][number],
    input: VisitInput,
    leases: LeaseProof[],
    remove: boolean,
  ) {
    if (locked.current || uncertain) return;
    locked.current = true;
    setBusy(true);
    setPending(undefined);
    setError('');
    try {
      const command: Command =
        'stopId' in place
          ? editVisit(page, day, place.stopId, input, leases, crypto.randomUUID(), remove)
          : appendVisit(
              page,
              day,
              place,
              input.stayMin,
              input.fixedStartMin,
              crypto.randomUUID(),
              crypto.randomUUID(),
              input.costKrw,
              input.memo,
            );
      const operation = command.operations[0];
      const key = operation.type === 'addVisit' ? operation.clientId : operation.stopId;
      const result = await api.preview(id, command);
      if (
        result.opId !== command.opId ||
        result.atRevision !== command.baseRevision ||
        !result.days.some(
          (d) => d.dayId === day.dayId && d.visits.some((v) => v.visitKey === key) !== remove,
        )
      ) {
        throw new Error('Invalid preview');
      }
      setPending({ command, preview: result, placeName: place.name });
    } catch (failure) {
      setError(status(failure));
      if ((failure as { status?: number } | null)?.status === 409) refresh();
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  async function save() {
    if (!pending || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      const receipt = await api.save(id, pending.command);
      if (
        receipt.opId !== pending.command.opId ||
        !Number.isSafeInteger(receipt.planRevision) ||
        receipt.planRevision <= pending.command.baseRevision
      ) {
        throw new Error('Invalid receipt');
      }
      setPending(undefined);
      setUncertain(false);
      refresh(receipt.planRevision);
      return true;
    } catch (failure) {
      setError(status(failure));
      const code = (failure as { status?: number } | null)?.status;
      setUncertain(!code || code === 408 || code >= 500);
      if (code === 409) {
        setPending(undefined);
        refresh();
      }
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return {
    busy,
    error,
    pending,
    uncertain,
    preview,
    save,
    reset: () => {
      if (!uncertain && !busy) {
        setPending(undefined);
        setError('');
      }
    },
  };
}
