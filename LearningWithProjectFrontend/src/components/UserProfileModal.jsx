import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { Check, Clock3, X } from "lucide-react";
import Card from "./Card.jsx";

const CONNECTION_STATUS_META = {
  accepted: {
    label: "Connected",
    icon: Check,
    className: "border-[#22C55E]/40 bg-[#0A0C11]/90 text-[#22C55E]",
  },
  interested: {
    label: "Request Sent",
    icon: Clock3,
    className: "border-[#222634] bg-[#0A0C11]/90 text-[#9FA7B6]",
  },
  ignored: {
    label: "Ignored",
    icon: null,
    className: "border-[#222634] bg-[#0A0C11]/90 text-[#6C7484]",
  },
  none: {
    label: "Not Connected",
    icon: null,
    className: "border-[#222634] bg-[#0A0C11]/90 text-[#9FA7B6]",
  },
};

const UserProfileModal = ({ user, onClose }) => {
  const closeButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const isOpen = Boolean(user);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (typeof document === "undefined") return null;

  const statusMeta = user?.connectionStatus
    ? CONNECTION_STATUS_META[user.connectionStatus]
    : null;
  const StatusIcon = statusMeta?.icon;
  const displayName =
    `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "User profile";

  return createPortal(
    <AnimatePresence>
      {user && (
        <Motion.div
          key="user-profile-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#000000]/75 p-4 backdrop-blur-sm"
        >
          <Motion.div
            key={user._id || displayName}
            role="dialog"
            aria-modal="true"
            aria-label={`${displayName} profile`}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative my-auto max-w-full"
          >
            <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex items-center justify-between gap-2">
              {statusMeta && (
                <span
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold shadow-md backdrop-blur-md ${statusMeta.className}`}
                >
                  {StatusIcon && <StatusIcon size={13} />}
                  {statusMeta.label}
                </span>
              )}

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close profile modal"
                title="Close"
                className="pointer-events-auto ml-auto flex h-8 w-8 items-center justify-center rounded-xl border border-[#222634] bg-[#0A0C11]/90 text-[#F1F4F9] shadow-md backdrop-blur-md transition-colors hover:border-[#E8602E]/40 hover:bg-[#151821] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8602E]"
              >
                <X size={16} />
              </button>
            </div>

            <Card
              user={user}
              expanded
              size="h-[min(72vh,36rem)] max-h-[calc(100dvh-2rem)] w-[min(90vw,26rem)]"
            />
          </Motion.div>
        </Motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default UserProfileModal;
