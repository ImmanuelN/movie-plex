import { imdbEndpoints } from '@/api/endpoints';
import { ListTitlesResponse, Title } from '@/api/types';

export const fetchTrending = async (): Promise<ListTitlesResponse> => {
  return imdbEndpoints.getTrendingTitles();
};

export const fetchTopMovies = async (): Promise<ListTitlesResponse> => {
  let res = await imdbEndpoints.getTopRatedMovies();
  console.debug('fetchTopMovies =>', res?.titles?.length ?? 0);
  // Fallback to a less-strict query if the top-rated query returns nothing
  if (!res?.titles?.length) {
    res = await imdbEndpoints.listTitles({ types: ['movie'], sortBy: 'SORT_BY_POPULARITY', sortOrder: 'ASC' });
    console.debug('fetchTopMovies fallback =>', res?.titles?.length ?? 0);
  }
  return res;
};

export const fetchTopTV = async (): Promise<ListTitlesResponse> => {
  let res = await imdbEndpoints.getTopRatedTVShows();
  console.debug('fetchTopTV =>', res?.titles?.length ?? 0);
  // Fallback to a popularity query if top-rated yields nothing
  if (!res?.titles?.length) {
    res = await imdbEndpoints.listTitles({ types: ['tvSeries', 'tvMiniSeries'], sortBy: 'SORT_BY_POPULARITY', sortOrder: 'ASC' });
    console.debug('fetchTopTV fallback =>', res?.titles?.length ?? 0);
  }
  return res;
};

export const fetchNewReleases = async (): Promise<ListTitlesResponse> => {
  return imdbEndpoints.getNewReleases();
};

export const fetchTitlesByGenre = async (genre: string, type?: 'movie' | 'tvSeries'): Promise<ListTitlesResponse> => {
  return imdbEndpoints.getTitlesByGenre(genre, type);
};

export const getTitleById = async (id: string): Promise<Title> => {
  return imdbEndpoints.getTitleById(id);
};

export const getFullTitleById = async (id: string) => {
  return imdbEndpoints.getFullTitleById(id);
};

export const getTitleCredits = async (id: string) => {
  return imdbEndpoints.getTitleCredits(id);
};

export default {
  fetchTrending,
  fetchTopMovies,
  fetchTopTV,
  fetchNewReleases,
  fetchTitlesByGenre,
  getTitleById,
  getFullTitleById,
};
