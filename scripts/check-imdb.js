const axios = require('axios');

async function check() {
  const base = 'https://api.imdbapi.dev';
  try {
    const trending = await axios.get(`${base}/titles`, {
      params: {
        sortBy: 'SORT_BY_POPULARITY',
        sortOrder: 'ASC',
        minVoteCount: 1000,
      },
    });
    console.log('trending count', trending.data.titles.length);

    const topMovies = await axios.get(`${base}/titles`, {
      params: {
        types: 'MOVIE',
        sortBy: 'SORT_BY_USER_RATING',
        sortOrder: 'DESC',
        minVoteCount: 1000,
        minAggregateRating: 7.0,
      },
    });
    console.log('topMovies count', topMovies.data.titles.length);

    // Build query manually to pass repeated 'types' params without array brackets
    const topTVQuery = new URLSearchParams();
    topTVQuery.append('types', 'TV_SERIES');
    topTVQuery.append('types', 'TV_MINI_SERIES');
    topTVQuery.append('sortBy', 'SORT_BY_USER_RATING');
    topTVQuery.append('sortOrder', 'DESC');
    topTVQuery.append('minVoteCount', '1000');
    topTVQuery.append('minAggregateRating', '7.0');
    const topTV = await axios.get(`${base}/titles?${topTVQuery.toString()}`);
    console.log('topTV count', topTV.data.titles.length);
  } catch (e) {
    console.error('error', e?.response?.status, e?.response?.data || e.message);
  }
}

check();