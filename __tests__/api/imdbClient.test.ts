import axios from 'axios';
import { imdbClient } from '@/api/imdbClient';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('IMDBClient', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns data from GET and caches it', async () => {
    mockedAxios.create.mockReturnValue(mockedAxios);
    mockedAxios.get.mockResolvedValue({ data: { ok: true } });

    const first = await imdbClient.get('/titles');
    expect(first).toEqual({ ok: true });
    expect(mockedAxios.get).toHaveBeenCalledTimes(1);

    const second = await imdbClient.get('/titles');
    expect(second).toEqual({ ok: true });
    // Should still be one call because we cache
    expect(mockedAxios.get).toHaveBeenCalledTimes(1);
  });
});
