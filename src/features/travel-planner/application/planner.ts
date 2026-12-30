import type { Place, Plan } from '../domain/plan';
export interface PlannerServices {
  list(): Plan[];
  save(plan: Plan): void;
  places(id: string): Promise<Place[]>;
}
export function savePlan(services: PlannerServices, plan: Plan) {
  try {
    services.save(plan);
    return true;
  } catch {
    return false;
  }
}
