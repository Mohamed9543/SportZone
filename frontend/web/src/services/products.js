import api from './api';

// query: { search, category, subcategory, brand, minPrice, maxPrice, size, color, inStock, minRating, sort, page, limit }
export const fetchProducts = async (query = {}) => {
  const params = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== '' && v !== null));
  const { data } = await api.get('/products', { params });
  return data;
};

export const fetchProductById = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data.product;
};

export const fetchRelatedProducts = async (id) => {
  const { data } = await api.get(`/products/${id}/related`);
  return data.products;
};

export const fetchRecommendations = async ({ limit, exclude } = {}) => {
  const { data } = await api.get('/products/recommendations', { params: { limit, exclude: exclude?.join(',') } });
  return data;
};

export const fetchFeaturedProducts = async () => {
  const { data } = await api.get('/products/featured');
  return data.products;
};

export const fetchProductReviews = async (productId) => {
  const { data } = await api.get(`/products/${productId}/reviews`);
  return data.reviews;
};

export const submitProductReview = async (productId, { rating, comment, images }) => {
  const form = new FormData();
  form.append('rating', rating);
  form.append('comment', comment);
  (images || []).forEach((img) => form.append('images', img));
  const { data } = await api.post(`/products/${productId}/reviews`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.review;
};

export const reportReview = async (reviewId) => {
  const { data } = await api.post(`/reviews/${reviewId}/report`);
  return data;
};
