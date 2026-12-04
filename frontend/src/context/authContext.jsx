import React, { createContext, useContext, useEffect, useState } from "react";
import authService from "../services/authServices";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = sessionStorage.getItem("estatex_token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await authService.getMe();
        setUser(response.data.data);
      } catch (error) {
        sessionStorage.removeItem("estatex_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const handleAuthResponse = (responseData) => {
    const { token, data, requiresOtp } = responseData;

    if (!requiresOtp && token && data) {
      sessionStorage.setItem("estatex_token", token);
      setUser(data);
    }

    return responseData;
  };

  // Step 1 of password login -> returns OTP challenge or direct session for legacy/admin users
  const login = async (credentials) => {
    const response = await authService.login(credentials);
    return handleAuthResponse(response.data);
  };

  // Step 1 of Google auth -> returns OTP challenge or direct session for verified/legacy/admin users
  const loginWithGoogle = async (googlePayload, mode = "register") => {
    const response = await authService.googleLogin(googlePayload, mode);
    return handleAuthResponse(response.data);
  };

  // Step 2 of login -> verifies OTP, stores JWT, sets user
  const verifyLoginOtp = async (otpToken, otp) => {
    const response = await authService.verifyLoginOtp(otpToken, otp);
    const { token, data } = response.data;

    sessionStorage.setItem("estatex_token", token);
    setUser(data);

    return data;
  };

  const resendLoginOtp = async (otpToken) => {
    const response = await authService.resendLoginOtp(otpToken);
    return response.data;
  };

  // Register -> does NOT log in until email is verified
  const register = async (userData) => {
    const response = await authService.register(userData);
    return response.data;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      sessionStorage.removeItem("estatex_token");
      setUser(null);
    }
  };

  const refreshUser = async () => {
    try {
      const response = await authService.getMe();
      const updatedUser = response.data.data;
      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      console.error("Failed to refresh user:", error);
      throw error;
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    loginWithGoogle,
    verifyLoginOtp,
    resendLoginOtp,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  return useContext(AuthContext);
};