import React, {createContext,useContext,useEffect,useState,} from "react";
import authService from "../services/authServices";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether a valid login session already exists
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

  // Login
  const login = async (credentials) => {
    const response = await authService.login(credentials);

    const { token, data } = response.data;

    sessionStorage.setItem("estatex_token", token);
    setUser(data);

    return data;
  };

  // Register
  const register = async (userData) => {
    const response = await authService.register(userData);

    const { token, data } = response.data;

    sessionStorage.setItem("estatex_token", token);
    setUser(data);

    return data;
  };

  // Logout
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
    register,
    logout,
    refreshUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to access authentication data
export const useAuth = () => {
  return useContext(AuthContext);
};
