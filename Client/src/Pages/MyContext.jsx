import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../utils/axiosInstance";

const Mycontext = createContext(null);

const MyContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");

  const refreshAuth = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      const { data } = await api.get("/session");
      setUser(data.user);
      setAuthError("");
      return true;
    } catch (error) {
      setUser(null);
      setAuthError(
        error.response?.status === 401
          ? ""
          : "Unable to check your sign-in status. Please check your connection and try again."
      );
      return false;
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    const { data } = await api.post("/logout");
    if (!data.success) {
      throw new Error(data.message || "Unable to sign out.");
    }
    setUser(null);
    setAuthError("");
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  return (
    <Mycontext.Provider value={{ user, isAuthLoading, authError, refreshAuth, signOut }}>
      {children}
    </Mycontext.Provider>
  );
};

const useMyContext = () => {
  const context = useContext(Mycontext);
  if (!context) {
    throw new Error("useMyContext must be used within MyContextProvider.");
  }
  return context;
};

export { useMyContext, MyContextProvider };
