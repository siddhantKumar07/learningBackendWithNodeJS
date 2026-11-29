import React, { useState, useEffect } from "react";
import { ToastContainer, Bounce, toast } from "react-toastify";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { base_url } from "../utils/constants.js";
import { useDispatch, useSelector } from "react-redux";
import { addUser } from "../utils/userSlice.js";
import { addFeed } from "../utils/feedSlice.js";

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
        if (response.data.token) {
          localStorage.setItem("token", response.data.token);
        }
        if (response.data.user) {
          dispatch(addUser(response.data.user));
        } else {
          await fetchProfile();
        }
        await fetchFeed();

        toast.success("Welcome back! Login successful.", {
          position: "top-right",
          autoClose: 1800,
          transition: Bounce,
        });

        setEmail("");
        setPassword("");
        navigate("/dashboard");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to login", {
        position: "top-right",
        autoClose: 2000,
        transition: Bounce,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProfile = async () => {
    const user = await axios.get(`${base_url}/profile/view`, {
      withCredentials: true,
    });

    if (!user.data) {
      navigate("/login");
      return;
    }

    dispatch(addUser(user.data.user));
  };

  const fetchFeed = async () => {
    try {
      const feed = await axios.get(`${base_url}/user/feed`, {
        withCredentials: true,
      });

      dispatch(addFeed(feed.data.feedUser));
    } catch (err) {
      console.log(err.response?.data?.message);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#0B0D10] px-4 py-12 text-[#E6EAF0]">
      <section className="relative grid w-full max-w-4xl overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] shadow-2xl md:grid-cols-2">
        <div className="hidden border-r border-[#2A313B] bg-[#11151B] p-10 text-[#E6EAF0] md:flex md:flex-col md:justify-between">
          <div>
            <div className="mb-6 flex items-center">
              <img
                src="/devcollab-logo.png"
                alt="DevCollab"
                className="h-8 w-auto object-contain"
              />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#E6EAF0]">
              Welcome back
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#9AA4B2]">
              Sign in to collaborate with developers, coordinate projects, and track workspace tasks.
            </p>
          </div>

          <div className="space-y-3 border-t border-[#2A313B] pt-6 text-xs text-[#9AA4B2]">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22A06B]" />
              <span>Project collaboration workspaces</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4F6BED]" />
              <span>Real-time team messaging & tasks</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleLogin}
          className="bg-[#161B22] p-8 text-[#E6EAF0] sm:p-10"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#E6EAF0]">Sign in</h2>
            <p className="mt-1.5 text-xs text-[#9AA4B2]">
              Enter your credentials to access your account.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">Email</span>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-2 text-xs text-[#E6EAF0] placeholder:text-[#717C8A] transition-colors duration-150 focus:border-[#4F6BED] focus:outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">
                Password
              </span>
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-2 text-xs text-[#E6EAF0] placeholder:text-[#717C8A] transition-colors duration-150 focus:border-[#4F6BED] focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 flex w-full items-center justify-center rounded-lg bg-[#4F6BED] py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#405BD0] disabled:opacity-50"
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

          <p className="mt-6 text-center text-xs text-[#9AA4B2]">
            Don&apos;t have an account?{" "}
            <Link
              to="/signup"
              className="font-medium text-[#4F6BED] hover:underline"
            >
              Create one
            </Link>
          </p>
        </form>
      </section>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
        transition={Bounce}
      />
    </main>
  );
};

export default Login;
