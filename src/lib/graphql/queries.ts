import { gql } from '@apollo/client';

export const GET_HANOK = gql`
  query GetHanok($id: ID!) {
    hanok(id: $id) {
      id
      name
      address
      images
      description
      highlights
      contentTags
      lat
      lng
    }
  }
`;

export const GET_HANOKS = gql`
  query GetHanoks($cursor: String, $limit: Int) {
    hanoks(cursor: $cursor, limit: $limit) {
      items {
        id
        name
        region
        address
        lat
        lng
        type
        badges
        image
        summary
      }
      hasMore
      nextCursor
    }
  }
`;

export const GET_DISCOVERY_PLACE = gql`
  query GetDiscoveryPlace($id: ID!) {
    discoveryPlace(id: $id) {
      placeId
      name
      address
      description
      images
      lat
      lng
      saveAvailable
      savedByMe
    }
  }
`;

export const GET_DISCOVERY_PLACES = gql`
  query GetDiscoveryPlaces($topicCode: String, $regionCode: String, $placeRole: String, $workId: String, $type: String, $sort: String, $cursor: String, $limit: Int) {
    discoveryPlaces(topicCode: $topicCode, regionCode: $regionCode, placeRole: $placeRole, workId: $workId, type: $type, sort: $sort, cursor: $cursor, limit: $limit) {
      items {
        placeId
        name
        region
        image
        topics
        savedByMe
      }
      totalCount
      hasMore
      nextCursor
    }
  }
`;

export const GET_WORK = gql`
  query GetWork($id: ID!) {
    work(id: $id) {
      workId
      title
      type
      releaseYear
      artwork
      summaryPoints
      officialPageUrl
      englishTitle
      artists { artistId name }
      publicPlaceCount
      workTags
    }
  }
`;

export const GET_WORKS = gql`
  query GetWorks($type: String, $q: String, $releaseYear: Int, $sort: String, $cursor: String, $limit: Int) {
    works(type: $type, q: $q, releaseYear: $releaseYear, sort: $sort, cursor: $cursor, limit: $limit) {
      items { workId title type releaseYear artwork }
      totalCount
      hasMore
      nextCursor
    }
  }
`;

