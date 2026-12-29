import { toast } from 'sonner';
import { create } from 'zustand';
import { useEffect, useRef, useState } from 'react';
import { apiRequest } from '@/lib/api/client';
import { appendWalk, type Stop, type Plan } from '../domain/walk';
import { useMapStore } from './useMapStore';

const validId = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export const usePlanMap = create<{ id: string; plan?: Plan; error?: string; refresh: number }>(() => ({
  id: '',
  refresh: 0,
}));

export function fitStops(stops: Stop[]) {
  const { map } = useMapStore.getState();
  if (!map || !stops.length) return;
  const maps = window.kakao.maps;
  const mobile = window.innerWidth < 1024;
  const points = stops.map((s) => new maps.LatLng(s.lat, s.lng));
  if (points.length === 1) {
    map.setLevel(4);
    map.setCenter(points[0]);
    map.panBy(mobile ? 0 : -230, mobile ? window.innerHeight * 0.19 : 0);
    return;
  }
  const bounds = new maps.LatLngBounds();
  points.forEach((point) => bounds.extend(point));
  map.setBounds(bounds, 110, 55, mobile ? window.innerHeight * 0.5 : 110, mobile ? 46 : 530);
}

// Planner links use /map?planId=…&dayId=… . Never write on navigation.
export function usePlanDay(id: string, dayId: string, focus: boolean) {
  const refresh = usePlanMap((s) => s.refresh);
  const map = useMapStore((s) => s.map);
  useEffect(() => {
    if (!map || !validId.test(id)) return;
    const ctrl = new AbortController();
    usePlanMap.setState({ id, plan: undefined, error: undefined });
    apiRequest<{ data: Plan }>('/trip-plans/' + id, {
      params: { anchorDayId: dayId || undefined, limit: 1 },
      signal: ctrl.signal,
      retry: false,
    })
      .then(({ data }) => {
        if (ctrl.signal.aborted) return;
        const day = data.days[0];
        if (!day || (dayId && day.dayId !== dayId)) throw Error();
        usePlanMap.setState({ plan: data });
        const stops = day.stops.flatMap((s) =>
          s.point ? [{ id: s.placeId || s.stopId, name: s.name, ...s.point }] : [],
        );
        useMapStore.setState({ journeyPlaces: stops });
        if (focus && stops.length) fitStops(stops);
      })
      .catch(() => {
        if (!ctrl.signal.aborted)
          usePlanMap.setState({ error: '일정을 열지 못했어요. 로그인과 참여 권한을 확인해 주세요.' });
      });
    return () => {
      ctrl.abort();
      usePlanMap.setState({ id: '', plan: undefined, error: undefined });
      useMapStore.setState({ journeyPlaces: [] });
    };
  }, [id, dayId, refresh, map, focus]);
}

export function useAppendWalk(stops: Stop[], pickedId: string, pickedPlan?: Plan, selectedDay?: string) {
  const linked = usePlanMap();
  const id = linked.id || pickedId;
  const plan = linked.plan ?? pickedPlan;
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<ReturnType<typeof appendWalk>>();
  const lock = useRef(false);
  const signature = JSON.stringify(stops.map((p) => [p.id, p.lat, p.lng]));
  useEffect(() => {
    setPending(undefined);
    setMessage('');
  }, [signature, plan, selectedDay]);
  const day = linked.id ? plan?.days[0] : plan?.days.find((d) => d.dayId === selectedDay);
  async function submit() {
    if (!day || !plan || lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      const cmd = pending ?? appendWalk(plan, day, stops, () => crypto.randomUUID());
      if (!cmd.operations.length) {
        setMessage('이미 일정에 있는 장소예요.');
        return;
      }
      const response = await apiRequest<{ data: { planRevision?: number; atRevision?: number } }>(
        '/trip-plans/' + id + (pending ? '/commands' : '/preview'),
        { method: 'POST', body: cmd, csrf: true, retry: false },
      );
      if (linked.id && usePlanMap.getState().plan !== plan) return;
      if (!pending) {
        if (response.data.atRevision !== plan.meta.planRevision) throw Error();
        setPending(cmd);
        setMessage(
          plan.meta.title +
            ' · ' +
            day.date +
            ' · 새 장소 ' +
            cmd.operations.length +
            '곳을 일정 끝에 추가해요. 각 30분, 이동 시간 미정',
        );
      } else {
        if (!response.data.planRevision) throw Error();
        toast.success(day.date + ' 일정에 ' + cmd.operations.length + '곳을 추가했어요.');
        if (linked.id) usePlanMap.setState((s) => ({ refresh: s.refresh + 1 }));
        useMapStore.setState({ detailId: null, selectedId: null, sheetSnap: 'peek' });
      }
    } catch {
      setMessage('일정을 확인하지 못했어요. 다시 시도하거나 최신 일정을 열어 주세요.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { day, submit, busy, message, pending };
}

type Summary = { planId: string; title: string; startDate: string; endDate: string };
export function usePlanPicker() {
  const [items, setItems] = useState<Summary[]>([]);
  const [more, setMore] = useState<string | null>(null);
  const [id, choose] = useState('');
  const [page, setPage] = useState<Plan>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  async function load(planId = '', cursor?: string) {
    request.current?.abort();
    const ctrl = new AbortController();
    request.current = ctrl;
    setLoading(true);
    setError('');
    if (planId) {
      choose(planId);
      setPage(undefined);
    }
    try {
      const options = { signal: ctrl.signal, retry: false, params: { cursor, limit: planId ? 7 : 20 } };
      if (!planId) {
        const { data } = await apiRequest<{ data: { items: Summary[]; nextCursor: string | null } }>(
          '/me/trip-plans',
          options,
        );
        if (ctrl.signal.aborted) return;
        setItems((list) => (cursor ? list.concat(data.items) : data.items));
        setMore(data.nextCursor);
        if (!data.items.length) setError('아직 참여 중인 여행 일정이 없어요.');
      } else {
        if (!validId.test(planId)) throw Error();
        const { data } = await apiRequest<{ data: Plan }>('/trip-plans/' + planId, options);
        if (!ctrl.signal.aborted) setPage(data);
      }
    } catch {
      if (!ctrl.signal.aborted) setError('공동 일정을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  }
  return { items, more, id, page, load, error, loading };
}
