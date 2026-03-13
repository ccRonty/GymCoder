import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getStored, loginRequest, logoutRequest, meRequest, setStored, clearStored } from "../api/client.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const stored = getStored();
  const [accessToken, setAccessToken] = useState(stored.accessToken || null);
  const [refreshToken, setRefreshToken] = useState(stored.refreshToken || null);
  const [user, setUser] = useState(stored.user || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!accessToken) return;
    setLoading(true);
    meRequest()
      .then((data) => setUser(data))
      .catch(() => {
        setAccessToken(null);
        setRefreshToken(null);
        setUser(null);
        clearStored();
      })
      .finally(() => setLoading(false));
  }, [accessToken]);

  const login = async (payload) => {
    const data = await loginRequest(payload);
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    setUser(data.user);
    setStored({ accessToken: data.accessToken, refreshToken: data.refreshToken, user: data.user });
  };

  const logout = async () => {
    try {
      if (refreshToken) await logoutRequest(refreshToken);
    } catch {
      // ignore
    }
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    clearStored();
  };

  const value = useMemo(
    () => ({ accessToken, refreshToken, user, login, logout, loading }),
    [accessToken, refreshToken, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
