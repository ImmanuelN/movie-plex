import { imdbClient } from './imdbClient';
import {
  ListTitlesParams,
  ListTitlesResponse,
  GetTitleResponse,
  BatchGetTitlesResponse,
  ListCreditsResponse,
  ListSeasonsResponse,
  ListEpisodesResponse,
  ListImagesResponse,
  ListVideosResponse,
  SearchTitlesResponse,
  SearchTitlesParams,
  GetNameResponse,
  ListNameFilmographyResponse,
  ListNameImagesResponse,
  BoxOffice,
} from './types';

class IMDBEndpoints {
  // ===== TITLES =====

  async listTitles(params?: ListTitlesParams): Promise<ListTitlesResponse> {
    // Normalize types to what the API expects (e.g., MOVIE, TV_SERIES, TV_MINI_SERIES)
    const normalizedParams = { ...params } as any;
    if (normalizedParams?.types && Array.isArray(normalizedParams.types)) {
      normalizedParams.types = normalizedParams.types.map((t: string) => {
        switch (String(t).toLowerCase()) {
          case 'movie':
          case 'movies':
            return 'MOVIE';
          case 'tvseries':
          case 'tv_series':
            return 'TV_SERIES';
          case 'tvminiseries':
          case 'tv_miniseries':
          case 'tv-mini-series':
            return 'TV_MINI_SERIES';
          case 'tvmovie':
          case 'tv_movie':
            return 'TV_MOVIE';
          case 'tv_special':
          case 'tvspecial':
            return 'TV_SPECIAL';
          case 'short':
            return 'SHORT';
          case 'video':
            return 'VIDEO';
          case 'videogame':
          case 'video_game':
            return 'VIDEO_GAME';
          default:
            return String(t).toUpperCase();
        }
      });
      // If there's only one type, send it as a string (API expects string for single type)
      if (normalizedParams.types.length === 1) {
        normalizedParams.types = normalizedParams.types[0];
      }
    }
    // join other array params into comma-separated values
    ['genres', 'countryCodes', 'languageCodes', 'nameIds', 'interestIds'].forEach((k) => {
      if (normalizedParams?.[k] && Array.isArray(normalizedParams[k])) {
        normalizedParams[k] = normalizedParams[k].join(',');
      }
    });
    console.debug('listTitles params:', JSON.stringify(normalizedParams));
    // If types is an array of multiple values, encode it as repeated query params
    if (Array.isArray(normalizedParams.types) && normalizedParams.types.length > 1) {
      const q = new URLSearchParams();
      // append types as repeated values
      normalizedParams.types.forEach((t: string) => q.append('types', t));
      Object.keys(normalizedParams).forEach((k) => {
        if (k === 'types') return;
        const val = (normalizedParams as any)[k];
        if (val === undefined || val === null) return;
        q.append(k, String(val));
      });
      return imdbClient.get<ListTitlesResponse>(`/titles?${q.toString()}`);
    }
    return imdbClient.get<ListTitlesResponse>('/titles', normalizedParams);
  }

  async getTitleById(titleId: string): Promise<GetTitleResponse> {
    return imdbClient.get<GetTitleResponse>(`/titles/${titleId}`);
  }

  async getFullTitleById(titleId: string) {
    const [title, images, videos, credits, boxOffice] = await Promise.all([
      this.getTitleById(titleId),
      this.getTitleImages(titleId),
      this.getTitleVideos(titleId),
      this.getTitleCredits(titleId),
      this.getTitleBoxOffice(titleId).catch(() => null),
    ]);
    return { title, images, videos, credits, boxOffice };
  }

  async batchGetTitles(titleIds: string[]): Promise<BatchGetTitlesResponse> {
    return imdbClient.get<BatchGetTitlesResponse>('/titles:batchGet', {
      ids: titleIds.join(','),
    });
  }

  async getTitleCredits(titleId: string): Promise<ListCreditsResponse> {
    return imdbClient.get<ListCreditsResponse>(`/titles/${titleId}/credits`);
  }

  async getTitleSeasons(titleId: string): Promise<ListSeasonsResponse> {
    return imdbClient.get<ListSeasonsResponse>(`/titles/${titleId}/seasons`);
  }

  async getTitleEpisodes(
    titleId: string,
    seasonNumber?: number
  ): Promise<ListEpisodesResponse> {
    return imdbClient.get<ListEpisodesResponse>(
      `/titles/${titleId}/episodes`,
      seasonNumber ? { seasonNumber, season: String(seasonNumber) } : undefined
    );
  }

  async getTitleImages(titleId: string): Promise<ListImagesResponse> {
    return imdbClient.get<ListImagesResponse>(`/titles/${titleId}/images`);
  }

  async getTitleVideos(titleId: string): Promise<ListVideosResponse> {
    return imdbClient.get<ListVideosResponse>(`/titles/${titleId}/videos`, { pageSize: 50 });
  }

  async getTitleBoxOffice(titleId: string): Promise<BoxOffice> {
    return imdbClient.get<BoxOffice>(`/titles/${titleId}/boxOffice`);
  }

  async searchTitles(params: SearchTitlesParams): Promise<SearchTitlesResponse> {
    return imdbClient.get<SearchTitlesResponse>('/search/titles', params);
  }

  // ===== NAMES =====

  async getNameById(nameId: string): Promise<GetNameResponse> {
    return imdbClient.get<GetNameResponse>(`/names/${nameId}`);
  }

  async getNameFilmography(nameId: string): Promise<ListNameFilmographyResponse> {
    return imdbClient.get<ListNameFilmographyResponse>(
      `/names/${nameId}/filmography`
    );
  }

  async getNameImages(nameId: string): Promise<ListNameImagesResponse> {
    return imdbClient.get<ListNameImagesResponse>(`/names/${nameId}/images`);
  }

  // ===== UTILITY METHODS =====

  async getTrendingTitles(): Promise<ListTitlesResponse> {
    return this.listTitles({
      sortBy: 'SORT_BY_POPULARITY',
      sortOrder: 'ASC',
      minVoteCount: 1000,
    });
  }

  async getTopRatedMovies(): Promise<ListTitlesResponse> {
    return this.listTitles({
      types: ['movie'],
      sortBy: 'SORT_BY_USER_RATING',
      sortOrder: 'DESC',
      // Lower vote count threshold to include more titles on public APIs
      minVoteCount: 1000,
      minAggregateRating: 7.0,
    });
  }

  async getTopRatedTVShows(): Promise<ListTitlesResponse> {
    return this.listTitles({
      // Include mini series and other common TV types for broader coverage
      types: ['tvSeries', 'tvMiniSeries'],
      sortBy: 'SORT_BY_USER_RATING',
      sortOrder: 'DESC',
      // Lower threshold for public API
      minVoteCount: 1000,
      minAggregateRating: 7.0,
    });
  }

  async getNewReleases(year?: number): Promise<ListTitlesResponse> {
    const currentYear = year || new Date().getFullYear();
    return this.listTitles({
      startYear: currentYear,
      sortBy: 'SORT_BY_RELEASE_DATE',
      sortOrder: 'DESC',
    });
  }

  async getTitlesByGenre(
    genre: string,
    type?: 'movie' | 'tvSeries'
  ): Promise<ListTitlesResponse> {
    return this.listTitles({
      genres: [genre],
      types: type ? [type] : undefined,
      sortBy: 'SORT_BY_POPULARITY',
      sortOrder: 'ASC',
    });
  }
}

export const imdbEndpoints = new IMDBEndpoints();
