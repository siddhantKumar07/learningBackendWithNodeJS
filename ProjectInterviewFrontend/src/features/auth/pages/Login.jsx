import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import InputAndLable from "../components/InputAndLable.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { loginValidation } from "../validation/authValidation.js";
import { AlertCircleIcon } from "../../../components/Icons.jsx";
import { AuthSplashLoader, Spinner } from "../../../components/LoadingStates.jsx";

const Login = () => {
  const navigate = useNavigate();
  const { user, loading, submitting, handleLogin } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState("");

  if (loading) {
    return <AuthSplashLoader label="Checking your session..." />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const validationError = loginValidation(formData);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    try {
      await handleLogin({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });
      navigate("/");
    } catch (err) {
      setErrorMessage(err.message || "Unable to sign in. Please try again.");
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-zinc-950 px-4 py-12 text-zinc-100">
      <div className="w-full max-w-sm rounded-xl border border-zinc-800 bg-zinc-900 p-6 sm:p-8">
        <div className="mb-6">
          <div className="mb-4 flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
            P
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-white">
            Sign in to prepAnalyze
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Access your interview preparation reports.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
            <AlertCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <InputAndLable
            label="Email"
            type="email"
            placeholder="you@example.com"
            name="email"
            autoComplete="email"
            setFormData={setFormData}
            formData={formData}
          />
          <InputAndLable
            label="Password"
            type="password"
            placeholder="Enter your password"
            name="password"
            autoComplete="current-password"
            setFormData={setFormData}
            formData={formData}
          />

          <button
            className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Spinner className="h-4 w-4" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign in</span>
            )}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-400">
          Don&apos;t have an account?{" "}
          <Link
            className="font-medium text-indigo-400 hover:text-indigo-300 hover:underline"
            to="/register"
          >
            Register
          </Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
