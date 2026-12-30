import { createDiscoveryUseCases } from './application/useCases';
import * as source from './infrastructure/discoverySource';

export const {
  getDiscoveryTopics, getDiscoveryPlaces, getDiscoveryPlaceDetail, getDiscoveryWorks,
  getDiscoveryWorkDetail, getKContents, togglePlaceSave,
} = createDiscoveryUseCases(source);
