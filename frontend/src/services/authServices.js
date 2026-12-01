import api from "./api";

const authService = {
  register: (userData) => {
    return api.post("/auth/register", userData);
  },

  login: (credentials) => {
    return api.post("/auth/login", credentials);
  },

  getMe: () => {
    return api.get("/auth/me");
  },

  logout: () => {
    return api.post("/auth/logout");
  },
  updateProfile: (profileData) => {
    return api.patch("/profile/me", profileData);
  },
};

export default authService;