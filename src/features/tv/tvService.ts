import { imdbEndpoints } from '@/api/endpoints';
import { ListSeasonsResponse, ListEpisodesResponse } from '@/api/types';

export const getSeasons = async (titleId: string): Promise<ListSeasonsResponse> => {
  return imdbEndpoints.getTitleSeasons(titleId);
};

export const getEpisodes = async (titleId: string, seasonNumber?: number): Promise<ListEpisodesResponse> => {
  return imdbEndpoints.getTitleEpisodes(titleId, seasonNumber);
};

export default { getSeasons, getEpisodes };
