import api from "./api";

const authService = {
  register: (userData) => {
    return api.post("/auth/register", userData);
  },

  verifyEmail: (token) => {
    return api.post("/auth/verify-email", { token });
  },

  resendVerification: (email) => {
    return api.post("/auth/resend-verification", { email });
  },

  login: (credentials) => {
    return api.post("/auth/login", credentials);
  },

  googleLogin: (credential) => {
    return api.post("/auth/google", { credential });
  },

  verifyLoginOtp: (otpToken, otp) => {
    return api.post("/auth/verify-login-otp", { otpToken, otp });
  },

  resendLoginOtp: (otpToken) => {
    return api.post("/auth/resend-login-otp", { otpToken });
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