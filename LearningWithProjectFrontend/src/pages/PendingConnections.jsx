import axios from "axios";
import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Check, Clock3, UserRound, X } from "lucide-react";
import toast from "react-hot-toast";
import { base_url } from "../utils/constants.js";
import { getSocket } from "../utils/socketClient.js";
import { upsertConnection } from "../utils/connectionSlice.js";
import { updateUserConnectionStatus } from "../utils/allUsersSlice.js";

const PendingConnection = () => {
  const dispatch = useDispatch();
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const fetchConnections = async () => {
      try {
        const response = await axios.get(`${base_url}/user/pendingRequest`, {
          withCredentials: true,
        });

        setConnections(response.data.allPendingRequest || []);
      } catch (error) {
        console.error(error.response?.data?.message);
        toast.error("Failed to load pending requests");
      } finally {
        setLoading(false);
      }
    };

    fetchConnections();

    const socket = getSocket();
    if (!socket) return;
    socket.on("connection:requestReceived", fetchConnections);
    return () => {
      socket.off("connection:requestReceived", fetchConnections);
    };
  }, []);

  const handleClick = async (status, requestId) => {
    setProcessingId(requestId);
    const currentReq = connections.find(
      (c) => (c._id || c.id) === requestId,
    );

    try {
      const { data } = await axios.post(
        `${base_url}/request/review/${status}/${requestId}`,
        {},
        { withCredentials: true },
      );

      setConnections((previous) =>
        previous.filter(
          (connection) => (connection._id || connection.id) !== requestId,
        ),
      );

      if (status === "accepted") {
        const acceptedUser = data?.acceptedUser || currentReq?.senderId;
        if (acceptedUser?._id) {
          dispatch(upsertConnection(acceptedUser));
          dispatch(
            updateUserConnectionStatus({
              userId: acceptedUser._id,
              status: "accepted",
            }),
          );
        }
        toast.success("Connection request accepted!");
      } else {
        toast.success("Connection request declined");
      }
    } catch (error) {
      console.error(error.response?.data?.message);
      toast.error(error.response?.data?.message || "Failed to process request");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <main className="flex h-full min-h-0 w-full items-center justify-center bg-[#000000]">
        <span className="loading loading-spinner loading-lg text-[#E8602E]" />
      </main>
    );
  }

  if (!connections.length) {
    return (
      <main className="flex h-full min-h-0 w-full items-center justify-center bg-[#000000] px-6 text-[#F1F4F9] font-body">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#222634] bg-[#0A0C11] text-[#E8602E] shadow-lg">
            <Clock3 size={24} />
          </div>

          <h1 className="text-base font-bold font-display text-white">No pending requests</h1>
          <p className="mt-1 text-xs text-[#9FA7B6] leading-relaxed">
            You’re all caught up. When someone sends you a connection request, it will appear here.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="h-full min-h-0 w-full overflow-y-auto bg-[#000000] px-4 py-6 text-[#F1F4F9] sm:px-8 font-body selection:bg-[#E8602E]/30 selection:text-white">
      <header className="mx-auto mb-6 max-w-7xl">
        <h1 className="text-xl font-bold font-display tracking-tight text-white">
          Pending Requests
        </h1>
        <p className="text-xs text-[#9FA7B6]">
          Review and respond to incoming connection requests
        </p>
      </header>

      <section className="mx-auto grid max-w-7xl gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {connections.map((connection) => {
          const requestId = connection._id || connection.id;
          const sender = connection.senderId;
          const isProcessing = processingId === requestId;

          return (
            <article
              key={requestId}
              className="overflow-hidden rounded-2xl border border-[#222634] bg-[#0A0C11] shadow-xl transition-all duration-150 hover:border-[#E8602E]/40"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={sender?.photoUrl}
                  alt={`${sender?.firstName || "User"} profile`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C11] via-transparent to-transparent" />

                <div className="absolute bottom-3 left-4 right-4">
                  <h2 className="text-lg font-bold font-display capitalize text-white">
                    {sender?.firstName} {sender?.lastName}
                  </h2>

                  <p className="line-clamp-2 text-xs text-[#9FA7B6]">
                    {sender?.about || "No introduction available."}
                  </p>
                </div>
              </div>

              <div className="p-4">
                <div className="mb-4 flex items-center justify-between rounded-xl border border-[#222634] bg-[#12151F] px-3.5 py-2 text-xs">
                  <span className="text-[#9FA7B6]">
                    {sender?.age ? `${sender.age} yrs` : "Age unavailable"}
                  </span>
                  <span className="capitalize text-[#9FA7B6]">
                    {sender?.gender || "Not specified"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleClick("accepted", requestId)}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#E8602E] to-[#C94717] py-2 text-xs font-bold text-white shadow-md shadow-[#E8602E]/25 transition-all duration-150 hover:shadow-[#E8602E]/40 active:scale-95 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      <Check size={14} />
                    )}
                    Accept
                  </button>

                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleClick("rejected", requestId)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#222634] bg-[#12151F] py-2 text-xs font-semibold text-[#EF4444] transition-all duration-150 hover:bg-[#EF4444]/10 active:scale-95 disabled:opacity-50"
                  >
                    <X size={14} />
                    Decline
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
};

export default PendingConnection;
