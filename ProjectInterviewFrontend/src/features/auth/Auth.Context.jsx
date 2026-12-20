import { useCallback, useEffect, useState } from "react";
import { AuthContextProvider } from "./authContext.js";
import {
  GetProfile,
  LoginApi,
  LogoutApi,
  RegisterApi,
} from "./services/auth.api.js";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      try {
        const data = await GetProfile();
        if (active && data?.user) {
          setUser(data.user);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = useCallback(async ({ email, password }) => {
    setSubmitting(true);
    try {
      const data = await LoginApi({ email, password });
      if (data?.user) {
        setUser(data.user);
      }
      return data;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const handleRegister = useCallback(async ({ username, email, password }) => {
    setSubmitting(true);
    try {
      const data = await RegisterApi({ username, email, password });
      if (data?.user) {
        setUser(data.user);
      }
      return data;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const handleLogout = useCallback(async () => {
    setSubmitting(true);
    try {
      await LogoutApi();
    } catch {
      // Clear local user session even if server cookie already expired
    } finally {
      setUser(null);
      setSubmitting(false);
    }
  }, []);

  return (
    <AuthContextProvider.Provider
      value={{
        user,
        setUser,
        loading,
        submitting,
        handleLogin,
        handleRegister,
        handleLogout,
      }}
    >
      {children}
    </AuthContextProvider.Provider>
  );
};

export default AuthProvider;
