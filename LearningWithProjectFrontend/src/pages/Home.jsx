import { useEffect, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { base_url } from "../utils/constants.js";
import { addUser, removeUser } from "../utils/userSlice.js";
import { setAllUsers } from "../utils/allUsersSlice.js";
import SideBar from "../components/SideBar.jsx";
import { startPresence, stopPresence } from "../utils/socketClient.js";
import { X } from "lucide-react";

const Home = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((store) => store.user);
  const allUsers = useSelector((store) => store.allUsers);
  const [isLoading, setIsLoading] = useState(!user?._id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer when route changes
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    // If profile is already cached in Redux store, skip redundant network call!
    if (user?._id) {
      setIsLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await axios.get(`${base_url}/profile/view`, {
          withCredentials: true,
          headers,
        });

        dispatch(addUser(response.data.user));
      } catch {
        dispatch(removeUser());
        navigate("/login", { replace: true });
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [dispatch, navigate, user?._id]);

  useEffect(() => {
    if (!user?._id) return;
    // If allUsers already cached in Redux store, skip redundant fetch
    if (Array.isArray(allUsers) && allUsers.length > 0) return;

    const fetchAllUsers = async () => {
      try {
        const response = await axios.get(`${base_url}/user/all`, {
          withCredentials: true,
        });
        dispatch(setAllUsers(response.data.users || []));
      } catch (error) {
        console.error(
          "Unable to load users for local search:",
          error.response?.data?.message || error.message,
        );
      }
    };

    fetchAllUsers();
  }, [dispatch, user?._id, allUsers]);

  useEffect(() => {
    if (!user?._id) return;

    startPresence(user._id);
  }, [user?._id]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#000000]">
        <span className="loading loading-spinner loading-lg text-[#E8602E]" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#000000] text-[#F1F4F9] font-body selection:bg-[#E8602E]/30 selection:text-white">
      <Navbar
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        isMobileMenuOpen={mobileMenuOpen}
      />

      <div className="relative flex min-h-0 w-full flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden h-full shrink-0 lg:block">
          <SideBar />
        </aside>

        {/* Mobile Sidebar Overlay Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <button
              type="button"
              aria-label="Close menu backdrop"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            />
            <div className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-[#222634] bg-[#0A0C11] shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#222634] px-4 py-3 bg-[#0A0C11]">
                <span className="text-xs font-bold uppercase tracking-wider text-[#9FA7B6] font-mono">
                  Navigation
                </span>
                <button
                  type="button"
                  aria-label="Close navigation"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1 text-[#6C7484] hover:bg-[#151821] hover:text-[#F1F4F9] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SideBar onItemClick={() => setMobileMenuOpen(false)} isMobileDrawer={true} />
              </div>
            </div>
          </div>
        )}

        <main className="h-full min-h-0 min-w-0 flex-1 overflow-hidden bg-[#000000]">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Home;
