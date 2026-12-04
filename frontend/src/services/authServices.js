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

  googleLogin: (googlePayload, mode = "register") => {
    const body =
      typeof googlePayload === "string"
        ? { credential: googlePayload, mode }
        : { ...googlePayload, mode };
    return api.post("/auth/google", body);
  },

  verifyRegistrationOtp: (otpToken, otp) => {
    return api.post("/auth/verify-registration-otp", { otpToken, otp });
  },

  resendRegistrationOtp: (otpToken) => {
    return api.post("/auth/resend-registration-otp", { otpToken });
  },

  verifyLoginOtp: (otpToken, otp) => {
    return api.post("/auth/verify-registration-otp", { otpToken, otp });
  },

  resendLoginOtp: (otpToken) => {
    return api.post("/auth/resend-registration-otp", { otpToken });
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