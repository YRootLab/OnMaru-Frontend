import type { WorkDetail } from '../../domain/types';
import { useWorkQuery } from '../../detailQueries';

export interface UseDiscoveryWorkDetailResult {
  work: WorkDetail | null;
  isLoading: boolean;
  isNotFound: boolean;
  isError: boolean;
}

export function useDiscoveryWorkDetail(workId: string): UseDiscoveryWorkDetailResult {
  const { data: work, loading, error } = useWorkQuery(workId);
  return {
    work,
    isLoading: loading,
    isNotFound: !loading && !error && !work,
    isError: !!error,
  };
}
