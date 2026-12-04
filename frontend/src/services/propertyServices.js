
import api from "./api";

const propertyServices = {
  getAllProperties: (params = {}) =>
  api.get("/properties", { params }),

  getPropertyById: (id) => api.get(`/properties/${id}`),

  createProperty: (propertyData) =>
    api.post("/properties", propertyData),

  getMyListings: () => api.get("/properties/my-listings"),

  updateProperty: (id, propertyData) =>
    api.patch(`/properties/${id}`, propertyData),

  deleteProperty: (id) => api.delete(`/properties/${id}`),

  // Upload multiple property images
  uploadPropertyImages: (propertyId, images) => {
    const formData = new FormData();

    images.forEach((image) => {
      formData.append("images", image);
    });

    return api.post(
      `/properties/${propertyId}/images`,
      formData
    );
  },

  // Delete an existing property image
  deletePropertyImage: (propertyId, imageId) =>
    api.delete(`/properties/${propertyId}/images/${imageId}`),

  reportProperty: (propertyId, reportData) =>
  api.post(`/properties/${propertyId}/report`, reportData),
};



export default propertyServices;
