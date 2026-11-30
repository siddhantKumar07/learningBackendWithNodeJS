import React, { useEffect } from "react";
import axios from "axios";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { MessageCircle, ArrowLeft, LayoutDashboard } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Chatlist from "../components/Chatlist.jsx";
import { addUser, removeUser } from "../utils/userSlice.js";
import { base_url } from "../utils/constants.js";
import { startPresence } from "../utils/socketClient.js";

const Chat = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((store) => store.user);

  // If path is /chat/:id, activeChatId exists
  const activeChatId = location.pathname.split("/")[2];

  useEffect(() => {
    // If user is already loaded in Redux, skip calling /profile/view!
    if (user?._id) {
      startPresence(user._id);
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
        if (response.data.user?._id) {
          startPresence(response.data.user._id);
        }
      } catch (error) {
        dispatch(removeUser());
        navigate("/login", { replace: true });
      }
    };

    fetchProfile();
  }, [dispatch, navigate, user?._id]);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#000000] font-body selection:bg-[#E8602E]/30 selection:text-white">
      <Navbar />

      <main className="flex min-h-0 w-full flex-1 overflow-hidden text-[#F1F4F9]">
        <section className="flex h-full w-full min-w-0 overflow-hidden">
          {/* Chat List Sidebar: On mobile, hidden when an active chat conversation is open */}
          <aside
            className={`h-full flex-col border-r border-[#222634] bg-[#0A0C11] ${
              activeChatId ? "hidden md:flex" : "flex"
            } w-full md:w-[300px] lg:w-[340px] shrink-0`}
          >
            <header className="flex shrink-0 items-center justify-between border-b border-[#222634] px-4 py-3.5 bg-[#0A0C11]">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#222634] bg-[#12151F] text-[#E8602E] shrink-0">
                  <MessageCircle size={16} />
                </div>

                <div className="min-w-0">
                  <h1 className="truncate text-sm font-bold font-display text-white">
                    Messages
                  </h1>
                  <p className="truncate text-[11px] text-[#6C7484]">
                    Direct conversations
                  </p>
                </div>
              </div>

              {/* Mobile quick-exit to App Dashboard */}
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                title="Return to Dashboard"
                className="flex items-center gap-1.5 rounded-lg border border-[#222634] bg-[#12151F] px-2.5 py-1 text-xs font-semibold text-[#9FA7B6] hover:bg-[#151821] hover:text-white transition-colors md:hidden"
              >
                <LayoutDashboard size={14} />
                <span>Home</span>
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <Chatlist />
            </div>
          </aside>

          {/* Active Conversation / Detail section: On mobile, visible when activeChatId exists */}
          <section
            className={`min-h-0 min-w-0 flex-1 overflow-hidden bg-[#000000] ${
              !activeChatId ? "hidden md:flex" : "flex"
            }`}
          >
            <div className="h-full min-h-0 w-full min-w-0">
              <Outlet />
            </div>
          </section>
        </section>
      </main>
    </div>
  );
};

export default Chat;
