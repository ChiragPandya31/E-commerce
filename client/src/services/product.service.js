import api from "./api";

export const getProducts = () => api.get("/products");
export const getProductById = (id) => api.get(`/products/${id}`);

/* Homepage optimized endpoints */
export const getMostSold = () => api.get("/products/most-sold");
export const getTopRated = () => api.get("/products/top-rated");
export const getTopDeals = () => api.get("/products/top-deals");
export const getNewArrivals = () => api.get("/products/new-arrivals");
export const getTrending = () => api.get("/products/trending");
