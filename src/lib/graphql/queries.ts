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
    }
  }
`;

export const GET_DISCOVERY_PLACES = gql`
  query GetDiscoveryPlaces($topicCode: String, $regionCode: String, $page: Int) {
    discoveryPlaces(topicCode: $topicCode, regionCode: $regionCode, page: $page) {
      items {
        placeId
        name
        region
        image
        topics
        savedByMe
      }
      totalCount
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
    }
  }
`;

export const SAVE_PLACE = gql`
  mutation SavePlace($placeId: ID!) {
    savePlace(placeId: $placeId)
  }
`;

export const UNSAVE_PLACE = gql`
  mutation UnsavePlace($placeId: ID!) {
    unsavePlace(placeId: $placeId)
  }
`;
