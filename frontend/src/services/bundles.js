import api from './api';

export const fetchBundles = async () => {
  const { data } = await api.get('/bundles');
  return data.bundles;
};
