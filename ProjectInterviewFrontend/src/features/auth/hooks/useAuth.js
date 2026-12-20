import { useContext } from "react";
import { AuthContextProvider } from "../authContext.js";

export const useAuth = () => {
  const context = useContext(AuthContextProvider);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
