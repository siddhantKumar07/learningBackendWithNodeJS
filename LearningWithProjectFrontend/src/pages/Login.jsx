import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { base_url } from "../utils/constants.js";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../utils/userSlice.js";
import { addFeed } from "../utils/feedSlice.js";
import devCollabLogo from "../assets/devcollab-logo.png";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector((store) => store.user);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentUser?._id) {
      navigate("/dashboard", { replace: true });
      return;
    }

    axios
      .get(`${base_url}/profile/view`, { withCredentials: true })
      .then((res) => {
        if (res.data?.user) {
          dispatch(addUser(res.data.user));
          navigate("/dashboard", { replace: true });
        }
      })
      .catch(() => {
        // Not authenticated, stay on login
      });
  }, [currentUser?._id, navigate, dispatch]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${base_url}/login`,
        { emailId: email, password },
        { withCredentials: true },
      );

      if (response.data.message === "login successful") {
        dispatch({ type: "store/resetAll" });
        const token = response.data.token;
        if (token) {
          localStorage.setItem("token", token);
        }
        if (response.data.user) {
          dispatch(addUser(response.data.user));
        } else {
          await fetchProfile(token);
        }
        await fetchFeed(token);

        toast.success("Welcome back! Login successful.");

        setEmail("");
        setPassword("");
        navigate("/dashboard");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProfile = async (explicitToken) => {
    const token = explicitToken || localStorage.getItem("token");
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const user = await axios.get(`${base_url}/profile/view`, {
      withCredentials: true,
      headers,
    });

    if (!user.data) {
      navigate("/login");
      return;
    }

    dispatch(addUser(user.data.user));
  };

  const fetchFeed = async (explicitToken) => {
    try {
      const token = explicitToken || localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const feed = await axios.get(`${base_url}/user/feed`, {
        withCredentials: true,
        headers,
      });

      dispatch(addFeed(feed.data.feedUser));
    } catch (err) {
      console.log(err.response?.data?.message);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#000000] px-4 py-12 text-[#F1F4F9] font-body selection:bg-[#E8602E]/30 selection:text-white">
      {/* Background subtle geometric line grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.03] [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#E8602E]/10 blur-[120px]" />

      <section className="relative grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#222634] bg-[#0A0C11] shadow-[0_25px_60px_rgba(0,0,0,0.6)] md:grid-cols-2">
        <div className="hidden border-r border-[#222634] bg-[#0E1017] p-10 text-[#F1F4F9] md:flex md:flex-col md:justify-between">
          <div>
            <div className="mb-8 flex items-center">
              <img
                src={devCollabLogo}
                alt="DevCollab"
                className="h-8 w-auto object-contain brightness-110"
              />
            </div>
            <div className="inline-flex items-center gap-2 border border-[#E8602E]/40 bg-[#E8602E]/10 px-3 py-1 text-[11px] font-bold font-mono tracking-wider text-[#E8602E] uppercase rounded-full mb-4">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E]" />
              DEVELOPER SQUAD ACCESS
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight font-display text-white">
              Welcome back
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#9FA7B6]">
              Sign in to collaborate with developers, coordinate projects, and track workspace tasks.
            </p>
          </div>

          <div className="space-y-3 border-t border-[#222634] pt-6 text-xs text-[#9FA7B6]">
            <div className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
              <span>Project collaboration workspaces</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E]" />
              <span>Real-time team messaging & tasks</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-[#0A0C11] p-8 text-[#F1F4F9] sm:p-10"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight font-display text-white">Sign in</h2>
            <p className="mt-1.5 text-xs text-[#9FA7B6]">
              Enter your credentials to access your account.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#9FA7B6]">Email</span>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#222634] bg-[#12151F] px-4 py-2.5 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] transition-all duration-150 focus:border-[#E8602E] focus:outline-none focus:ring-1 focus:ring-[#E8602E]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#9FA7B6]">
                Password
              </span>
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#222634] bg-[#12151F] px-4 py-2.5 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] transition-all duration-150 focus:border-[#E8602E] focus:outline-none focus:ring-1 focus:ring-[#E8602E]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-3 flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#E8602E] to-[#C94717] py-3 text-xs font-bold text-white shadow-lg shadow-[#E8602E]/25 transition-all duration-150 hover:shadow-[#E8602E]/40 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <span className="loading loading-spinner loading-xs mr-2" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[#9FA7B6]">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="font-bold text-[#E8602E] hover:underline"
            >
              Create one
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
};

export default Login;
