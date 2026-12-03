import api from "./api";

const favoriteServices = {
  getFavorites: () => api.get("/favorites"),

  addFavorite: (propertyId) =>
    api.post(`/favorites/${propertyId}`),

  removeFavorite: (propertyId) =>
    api.delete(`/favorites/${propertyId}`),
};

export default favoriteServices;