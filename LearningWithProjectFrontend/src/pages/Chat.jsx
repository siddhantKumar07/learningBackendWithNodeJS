import React, { useEffect } from "react";
import axios from "axios";
import { Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { MessageCircle } from "lucide-react";
import Navbar from "../components/Navbar.jsx";
import Chatlist from "../components/Chatlist.jsx";
import { addUser, removeUser } from "../utils/userSlice.js";
import { base_url } from "../utils/constants.js";
import { startPresence } from "../utils/socketClient.js";

const Chat = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((store) => store.user);

  useEffect(() => {
    if (user?._id) {
      startPresence(user._id);
    }
  }, [user?._id]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get(`${base_url}/profile/view`, {
          withCredentials: true,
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
  }, [dispatch, navigate]);

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-[#0B0D10]">
      <Navbar />

      <main className="flex min-h-0 w-full flex-1 overflow-hidden text-[#E6EAF0]">
        <section className="flex h-full w-full min-w-0 overflow-hidden">
          <aside className="flex h-full w-[280px] shrink-0 flex-col border-r border-[#2A313B] bg-[#0B0D10] lg:w-[320px]">
            <header className="flex shrink-0 items-center gap-2.5 border-b border-[#2A313B] px-4 py-3.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A313B] bg-[#161B22] text-[#4F6BED]">
                <MessageCircle size={16} />
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold text-[#E6EAF0]">
                  Messages
                </h1>
                <p className="truncate text-[11px] text-[#717C8A]">
                  Direct conversations
                </p>
              </div>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <Chatlist />
            </div>
          </aside>

          <section className="min-h-0 min-w-0 flex-1 overflow-hidden bg-[#11151B]">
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
