export const typeDefs = `#graphql
  type HanokItem {
    id: ID!
    name: String!
    region: String!
    address: String
    lat: Float
    lng: Float
    type: String!
    badges: [String!]!
    image: String
    summary: String!
  }

  type HanokConnection {
    items: [HanokItem!]!
    hasMore: Boolean!
    nextCursor: String
  }

  type HanokDetail {
    id: ID!
    name: String!
    address: String!
    images: [String!]!
    description: String!
    highlights: [String!]!
    contentTags: [String!]!
    lat: Float
    lng: Float
  }

  type DiscoveryPlace {
    placeId: ID!
    name: String!
    region: String!
    image: String
    topics: [String!]!
    savedByMe: Boolean
  }

  type DiscoveryPlacesPage {
    items: [DiscoveryPlace!]!
    totalCount: Int!
  }

  type DiscoveryPlaceDetail {
    placeId: ID!
    name: String!
    address: String!
    description: String!
    images: [String!]!
    lat: Float
    lng: Float
  }

  type Work {
    workId: ID!
    title: String!
    type: String!
    releaseYear: Int
    artwork: String
  }

  type WorksPage {
    items: [Work!]!
    totalCount: Int!
  }

  type WorkDetail {
    workId: ID!
    title: String!
    type: String!
    releaseYear: Int
    artwork: String
    summaryPoints: [String!]!
    officialPageUrl: String
  }

  type Query {
    hanoks(cursor: String, limit: Int): HanokConnection!
    hanok(id: ID!): HanokDetail
    discoveryPlaces(topicCode: String, regionCode: String, page: Int): DiscoveryPlacesPage!
    discoveryPlace(id: ID!): DiscoveryPlaceDetail
    works(topicCode: String, page: Int): WorksPage!
    work(id: ID!): WorkDetail
  }

  # Save/unsave는 인증 토큰이 클라이언트 메모리에만 존재하므로
  # 서버사이드 resolver를 거치지 않고 클라이언트에서 직접 REST 호출.
  type _Placeholder {
    _: Boolean
  }
`;
