import { imdbEndpoints } from '@/api/endpoints';
import { GetNameResponse } from '@/api/types';

export const fetchActorById = async (id: string): Promise<GetNameResponse> => {
  return imdbEndpoints.getNameById(id);
};

export const fetchActorFilmography = async (id: string) => {
  const response = await imdbEndpoints.getNameFilmography(id);
  // API returns 'credits' but we map to 'filmography' for consistency
  return {
    filmography: response.credits || [],
    totalCount: response.totalCount || 0,
  };
};

export default { fetchActorById, fetchActorFilmography };
