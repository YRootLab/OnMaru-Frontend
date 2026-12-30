import { conversationHttpRepository } from '@/features/journey-curator/infrastructure/conversationHttpRepository';
import type { PlannerServices } from '../application/planner';
import type { Plan } from '../domain/plan';

const key = 'onmaru.planner.local.v1';
function list(): Plan[] {
  const plans: Plan[] = JSON.parse(localStorage.getItem(key) ?? '[]');
  if (
    !Array.isArray(plans) ||
    !plans.every(
      (p) =>
        typeof p?.id === 'string' &&
        typeof p.title === 'string' &&
        Number.isFinite(Date.parse(p.start)) &&
        Number.isInteger(p.days) &&
        p.days > 0 &&
        p.days <= 366 &&
        Array.isArray(p.colors) &&
        Array.isArray(p.stops) &&
        p.stops.every(
          (s) =>
            typeof s?.name === 'string' &&
            typeof s.id === 'string' &&
            [s.start, s.duration, s.travel, s.day, s.cost].every(Number.isFinite),
        ),
    )
  )
    throw Error('Invalid plan');
  return plans;
}
export const services: PlannerServices = {
  list,
  save(plan) {
    localStorage.setItem(key, JSON.stringify([plan, ...list().filter((p) => p.id !== plan.id)]));
  },
  async places(id) {
    const snapshot = await conversationHttpRepository.getExploration(id);
    return (
      (snapshot.pendingProposal?.board ?? snapshot.board)?.resources
        .filter((r) => r.ref.type === 'PLACE')
        .map((r) => ({ name: r.title, category: '온이의 추천' })) ?? []
    );
  },
};
