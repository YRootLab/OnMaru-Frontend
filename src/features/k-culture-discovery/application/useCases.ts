import type {
  DiscoveryTopic,
  DiscoveryPlaceDetail,
  WorkDetail,
  DiscoveryPlacesParams,
  DiscoveryWorksParams,
  DiscoveryPlacesPage,
  DiscoveryWorksPage,
  KContentsPage,
} from '../domain/types';

export interface DiscoverySource {
  fetchDiscoveryTopics(): Promise<DiscoveryTopic[]>;
  fetchDiscoveryPlaces(params?: DiscoveryPlacesParams): Promise<DiscoveryPlacesPage>;
  fetchDiscoveryPlaceDetail(placeId: string): Promise<DiscoveryPlaceDetail | null>;
  fetchDiscoveryWorks(params?: DiscoveryWorksParams): Promise<DiscoveryWorksPage>;
  fetchDiscoveryWorkDetail(workId: string): Promise<WorkDetail | null>;
  fetchKContents(placeId: string): Promise<KContentsPage>;
  savePlace(placeId: string): Promise<void>;
  unsavePlace(placeId: string): Promise<void>;
}

export function createDiscoveryUseCases(source: DiscoverySource) {
  return {
    getDiscoveryTopics: () => source.fetchDiscoveryTopics(),
    getDiscoveryPlaces: (params?: DiscoveryPlacesParams) => source.fetchDiscoveryPlaces(params),
    getDiscoveryPlaceDetail: (placeId: string) => source.fetchDiscoveryPlaceDetail(placeId),
    getDiscoveryWorks: (params?: DiscoveryWorksParams) => source.fetchDiscoveryWorks(params),
    getDiscoveryWorkDetail: (workId: string) => source.fetchDiscoveryWorkDetail(workId),
    getKContents: (placeId: string) => source.fetchKContents(placeId),
    togglePlaceSave: (placeId: string, currentlySaved: boolean) =>
      currentlySaved ? source.unsavePlace(placeId) : source.savePlace(placeId),
  };
}
