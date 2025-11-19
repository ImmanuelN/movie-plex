import { imdbEndpoints } from '@/api/endpoints';
import { GetNameResponse } from '@/api/types';

export const fetchActorById = async (id: string): Promise<GetNameResponse> => {
  return imdbEndpoints.getNameById(id);
};

export const fetchActorFilmography = async (id: string) => {
  return imdbEndpoints.getNameFilmography(id);
};

export default { fetchActorById, fetchActorFilmography };
