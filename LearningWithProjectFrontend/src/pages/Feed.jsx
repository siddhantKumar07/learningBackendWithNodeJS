import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { Compass, Heart, X } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import Card from "../components/Card.jsx";
import { base_url } from "../utils/constants.js";
import { addFeed, removeFeedUser, getIsFeedFetched } from "../utils/feedSlice.js";
import { updateUserConnectionStatus } from "../utils/allUsersSlice.js";

const Feed = () => {
  const dispatch = useDispatch();
  const feedUser = useSelector((store) => store.feed);
  const [swipe, setSwipe] = useState(null);
  const [loading, setLoading] = useState(!getIsFeedFetched());

  useEffect(() => {
    if (getIsFeedFetched()) {
      setLoading(false);
      return;
    }

    const loadFeed = async () => {
      try {
        const response = await axios.get(`${base_url}/user/feed`, {
          withCredentials: true,
        });

        dispatch(addFeed(response.data.feedUser || []));
      } catch (error) {
        console.error(error.response?.data?.message);
      } finally {
        setLoading(false);
      }
    };

    loadFeed();
  }, [dispatch, feedUser.length]);

  const handleDragEnd = async (_, info, user) => {
    if (swipe || Math.abs(info.offset.x) < 130) return;

    const direction = info.offset.x > 0 ? 1 : -1;
    const status = direction === -1 ? "interested" : "ignored";

    setSwipe({ userId: user._id, direction });

    try {
      await axios.post(
        `${base_url}/request/send/${status}/${user._id}`,
        {},
        { withCredentials: true },
      );
      dispatch(updateUserConnectionStatus({ userId: user._id, status }));
      if (status === "interested") {
        toast.success(`Connection request sent to ${user.firstName || "developer"}`);
      }
      if(status === "ignored") {
        toast.success(`You have ignored ${user.firstName || "developer"}`);
      }
    } catch (error) {
      console.error(error.response?.data?.message);
      toast.error(error.response?.data?.message || "Failed to send request");
    }
  };

  if (loading) {
    return (
      <main className="flex h-full min-h-0 w-full items-center justify-center bg-[#000000]">
        <span className="loading loading-spinner loading-lg text-[#E8602E]" />
      </main>
    );
  }

  const activeUser = feedUser.at(-1);
  const backUser = feedUser.at(-2);

  return (
    <main className="relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-[#000000] text-[#F1F4F9] font-body selection:bg-[#E8602E]/30 selection:text-white">
      <header className="relative z-10 flex shrink-0 items-center justify-between border-b border-[#222634] px-6 py-3.5 bg-[#000000]/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-[#222634] bg-[#12151F] p-2 text-[#E8602E]">
            <Compass size={18} />
          </div>

          <div>
            <h1 className="text-base font-bold font-display tracking-tight text-white">
              Discover Developers
            </h1>
            <p className="text-xs text-[#9FA7B6]">
              Swipe right to connect or left to skip
            </p>
          </div>
        </div>
      </header>

      <section className="relative flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-hidden px-4 py-5">
        {!activeUser && (
          <div className="text-center text-[#E6EAF0]">
            <h2 className="text-lg font-bold text-[#E6EAF0]">You’re all caught up!</h2>
            <p className="mt-1 text-xs text-[#9AA4B2]">
              Check back later for more developer profiles.
            </p>
          </div>
        )}

        <div className="relative flex min-h-0 flex-1 items-center justify-center">
          <AnimatePresence initial={false}>
            {backUser && (
              <Motion.div
                key={`back-${backUser._id}`}
                className="absolute"
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 0.35, scale: 0.94, y: 14 }}
                transition={{ duration: 0.3 }}
                style={{ zIndex: 1, willChange: "transform, opacity" }}
              >
                <Card
                  user={backUser}
                  size="h-[min(60vh,34rem)] w-[min(84vw,24rem)] sm:h-[min(68vh,36rem)] sm:w-[min(88vw,26rem)]"
                />
              </Motion.div>
            )}

            {activeUser && (
              <Motion.div
                key={activeUser._id}
                className="absolute touch-pan-y"
                drag={swipe ? false : "x"}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.65}
                dragMomentum={false}
                initial={{ opacity: 0, scale: 0.96, y: 15 }}
                animate={
                  swipe?.userId === activeUser._id
                    ? {
                        x: swipe.direction * 900,
                        rotate: swipe.direction * 18,
                        opacity: 0,
                        transition: { duration: 0.35 },
                      }
                    : {
                        x: 0,
                        y: 0,
                        rotate: 0,
                        scale: 1,
                        opacity: 1,
                        transition: { duration: 0.3 },
                      }
                }
                whileDrag={{ scale: 1.02 }}
                onDragEnd={(event, info) =>
                  handleDragEnd(event, info, activeUser)
                }
                onAnimationComplete={() => {
                  if (swipe?.userId === activeUser._id) {
                    dispatch(removeFeedUser(activeUser._id));
                    setSwipe(null);
                  }
                }}
                style={{ zIndex: 2, willChange: "transform, opacity" }}
              >
                <Card
                  user={activeUser}
                  show
                  size="h-[min(60vh,34rem)] w-[min(84vw,24rem)] sm:h-[min(68vh,36rem)] sm:w-[min(88vw,26rem)]"
                />
              </Motion.div>
            )}
          </AnimatePresence>
        </div>

      </section>
    </main>
  );
};

export default Feed;
