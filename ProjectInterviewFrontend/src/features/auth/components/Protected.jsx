import { Navigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { AuthSplashLoader } from "../../../components/LoadingStates.jsx";

const Protected = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <AuthSplashLoader label="Checking your session..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default Protected;
