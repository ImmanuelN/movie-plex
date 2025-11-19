// Core API Types
export interface Image {
  url: string;
  width: number;
  height: number;
  type?: string;
}

export interface Rating {
  aggregateRating: number;
  voteCount: number;
}

export interface Metacritic {
  url: string;
  score: number;
  reviewCount: number;
}

export interface PrecisionDate {
  year: number;
  month?: number;
  day?: number;
}

export interface Country {
  code: string;
  name: string;
}

export interface Language {
  code: string;
  name: string;
}

export interface NameMeterRanking {
  currentRank: number;
  changeDirection?: string;
  difference?: number;
}

export interface Name {
  id: string;
  displayName: string;
  alternativeNames?: string[];
  primaryImage?: Image;
  primaryProfessions?: string[];
  biography?: string;
  heightCm?: number;
  birthName?: string;
  birthDate?: PrecisionDate;
  birthLocation?: string;
  deathDate?: PrecisionDate;
  deathLocation?: string;
  deathReason?: string;
  meterRanking?: NameMeterRanking;
}

export interface Interest {
  id: string;
  name: string;
  primaryImage?: Image;
  description?: string;
  isSubgenre?: boolean;
  similarInterests?: Interest[];
}

export type TitleType =
  | 'movie'
  | 'tvSeries'
  | 'tvMiniSeries'
  | 'tvMovie'
  | 'tvSpecial'
  | 'short'
  | 'video'
  | 'videoGame';

export interface Title {
  id: string;
  type: TitleType;
  isAdult?: boolean;
  primaryTitle: string;
  originalTitle: string;
  primaryImage?: Image;
  startYear?: number;
  endYear?: number;
  runtimeSeconds?: number;
  genres?: string[];
  rating?: Rating;
  metacritic?: Metacritic;
  plot?: string;
  directors?: Name[];
  writers?: Name[];
  stars?: Name[];
  originCountries?: Country[];
  spokenLanguages?: Language[];
  interests?: Interest[];
}

export interface Episode {
  id: string;
  // API sometimes returns a numeric seasonNumber or a string 'season' (e.g., "1" or "unknown").
  seasonNumber?: number;
  season?: string;
  episodeNumber: number;
  primaryTitle: string;
  originalTitle?: string;
  primaryImage?: Image;
  plot?: string;
  runtimeSeconds?: number;
  releaseDate?: PrecisionDate;
  rating?: Rating;
}

export interface Season {
  // Some responses return `season` as a string (e.g., "1", "unknown"). Keep both for safety.
  seasonNumber?: number;
  season?: string;
  episodeCount?: number;
  episodes?: Episode[];
}

export interface Credit {
  name: Name;
  category?: string;
  characters?: string[];
  jobs?: string[];
  attributes?: string[];
}

export interface Video {
  id: string;
  primaryTitle: string;
  description?: string;
  url: string;
  thumbnailUrl?: string;
  runtime?: number;
  contentType?: string;
}

export interface AKA {
  title: string;
  region?: string;
  language?: string;
  types?: string[];
  attributes?: string[];
  isOriginalTitle?: boolean;
}

export interface ReleaseDate {
  date: PrecisionDate;
  country?: Country;
  releaseAttributes?: string[];
}

export interface AwardNomination {
  awardName: string;
  category: string;
  isWinner: boolean;
  year?: number;
  event?: string;
  names?: Name[];
}

export interface ParentsGuideItem {
  category: string;
  severity: string;
  items?: string[];
}

export interface Certificate {
  country: Country;
  certificate: string;
  attributes?: string[];
}

export interface CompanyCredit {
  company: {
    id: string;
    name: string;
  };
  countries?: Country[];
  attributes?: string[];
  category?: string;
}

export interface BoxOffice {
  budget?: {
    amount: number;
    currency: string;
  };
  gross?: {
    amount: number;
    currency: string;
  };
  openingWeekendGross?: {
    amount: number;
    currency: string;
    weekendEndDate?: PrecisionDate;
  };
}

// API Response Types
export interface ListTitlesResponse {
  titles: Title[];
  totalCount: number;
  nextPageToken?: string;
}

export interface GetTitleResponse extends Title {}

export interface BatchGetTitlesResponse {
  titles: Title[];
}

export interface ListCreditsResponse {
  credits: Credit[];
  totalCount: number;
}

export interface ListSeasonsResponse {
  seasons: Season[];
}

export interface ListEpisodesResponse {
  episodes: Episode[];
  totalCount: number;
}

export interface ListImagesResponse {
  images: Image[];
  totalCount: number;
}

export interface ListVideosResponse {
  videos: Video[];
  totalCount: number;
}

export interface SearchTitlesResponse {
  titles: Title[];
  totalCount?: number;
  query?: string;
}

export interface GetNameResponse extends Name {}

export interface ListNameFilmographyResponse {
  credits: {
    title: Title;
    category?: string;
    characters?: string[];
    jobs?: string[];
    episodeCount?: number;
  }[];
  totalCount: number;
  nextPageToken?: string;
}

export interface ListNameImagesResponse {
  images: Image[];
  totalCount: number;
}

// API Request Params
export interface ListTitlesParams {
  types?: TitleType[];
  genres?: string[];
  countryCodes?: string[];
  languageCodes?: string[];
  nameIds?: string[];
  interestIds?: string[];
  startYear?: number;
  endYear?: number;
  minVoteCount?: number;
  maxVoteCount?: number;
  minAggregateRating?: number;
  maxAggregateRating?: number;
  sortBy?: 'SORT_BY_POPULARITY' | 'SORT_BY_RELEASE_DATE' | 'SORT_BY_USER_RATING' | 'SORT_BY_USER_RATING_COUNT' | 'SORT_BY_YEAR';
  sortOrder?: 'ASC' | 'DESC';
  pageToken?: string;
}

export interface SearchTitlesParams {
  query: string;
  types?: TitleType[];
  limit?: number;
}

// Error Types
export interface APIError {
  code: number;
  message: string;
  details?: any[];
}
