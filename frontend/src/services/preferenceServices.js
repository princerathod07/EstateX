import api from "./api";

const preferenceServices = {
  // Create buyer preference
  createPreference: (preferenceData) =>
    api.post("/preferences", preferenceData),

  // Get logged-in user's preference
  getMyPreference: () =>
    api.get("/preferences/me"),

  // Update buyer preference
  updatePreference: (preferenceData) =>
    api.patch("/preferences/me", preferenceData),

  // Delete buyer preference
  deletePreference: () =>
    api.delete("/preferences/me"),
};

export default preferenceServices;
