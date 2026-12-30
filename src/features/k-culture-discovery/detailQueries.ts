import { useApolloPlace } from './infrastructure/useApolloPlace';
import { useApolloWork } from './infrastructure/useApolloWork';
import type { DiscoveryPlaceDetail, WorkDetail } from './domain/types';

type DetailQuery<T> = (id: string) => { data: T | null; loading: boolean; error: unknown };

export const usePlaceQuery: DetailQuery<DiscoveryPlaceDetail> = useApolloPlace;
export const useWorkQuery: DetailQuery<WorkDetail> = useApolloWork;
