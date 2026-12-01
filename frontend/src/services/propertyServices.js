import api from "./api";

const propertyServices = {
  getAllProperties: () => api.get("/properties"),

  getPropertyById: (id) => api.get(`/properties/${id}`),

  createProperty: (propertyData) =>
    api.post("/properties", propertyData),

  getMyListings: () => api.get("/properties/my-listings"),

  updateProperty: (id, propertyData) =>
    api.patch(`/properties/${id}`, propertyData),

  deleteProperty: (id) => api.delete(`/properties/${id}`),
};

export default propertyServices;
