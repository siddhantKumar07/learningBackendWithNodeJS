import React, { useState } from "react";
import { motion as Motion } from "framer-motion";
import { useSelector } from "react-redux";
import { Heart, User, X } from "lucide-react";

const Card = ({ user, show = false, size, expanded = false }) => {
  const storedUser = useSelector((store) => store.user);
  const [failedPhotoUrl, setFailedPhotoUrl] = useState(null);

  const firstName = user ? user.firstName || "" : storedUser?.firstName || "";
  const lastName = user ? user.lastName || "" : storedUser?.lastName || "";
  const fullName = `${firstName} ${lastName}`.trim() || "Unknown user";
  const showPhoto = Boolean(user?.photoUrl) && failedPhotoUrl !== user.photoUrl;
  const visibleSkills = Array.isArray(user?.skills)
    ? expanded
      ? user.skills
      : user.skills.slice(0, 4)
    : [];

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border border-[#222634] bg-[#0A0C11] shadow-2xl font-body ${size}`}
      style={{ contain: "layout paint", willChange: "transform" }}
    >
      {showPhoto ? (
        <img
          src={user.photoUrl}
          alt={fullName}
          draggable="false"
          loading="eager"
          onError={() => setFailedPhotoUrl(user.photoUrl)}
          className="absolute inset-0 h-full w-full select-none object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#12151F] text-[#6C7484]">
          <User size={64} strokeWidth={1.2} />
        </div>
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-[#000000]/60 to-transparent" />

      {show && (
        <div className="absolute left-3 right-3 top-3 flex justify-between">
          <div className="flex items-center gap-1.5 rounded-xl border border-[#22C55E]/40 bg-[#0A0C11]/90 px-3 py-1 text-xs font-bold text-[#22C55E] backdrop-blur-md shadow-md">
            <Heart size={14} />
            Interested
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-[#EF4444]/40 bg-[#0A0C11]/90 px-3 py-1 text-xs font-bold text-[#EF4444] backdrop-blur-md shadow-md">
            Skip
            <X size={14} />
          </div>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-[#F1F4F9]">
        <h2 className="text-lg sm:text-xl font-bold font-display capitalize tracking-tight text-white">
          {fullName}
        </h2>

        {expanded ? (
          <p className="mt-1 break-words text-xs text-[#9FA7B6] leading-relaxed">
            {user?.about?.trim() || "No bio available."}
          </p>
        ) : (
          user?.about && (
            <p className="mt-1 line-clamp-2 text-xs text-[#9FA7B6] leading-relaxed">
              {user.about}
            </p>
          )
        )}

        <div className="mt-2.5 sm:mt-3 flex flex-wrap gap-1.5">
          {visibleSkills.length > 0 ? (
            visibleSkills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="rounded-lg border border-[#222634] bg-[#12151F]/90 px-2 py-0.5 text-[10px] sm:text-[11px] font-mono text-[#F1F4F9]"
              >
                {skill}
              </span>
            ))
          ) : (
            <span className="text-xs text-[#6C7484]">No skills listed</span>
          )}
        </div>

        <div className="mt-2.5 sm:mt-3.5 flex justify-between border-t border-[#222634] pt-2 sm:pt-2.5 text-[11px] sm:text-xs text-[#9FA7B6]">
          <span>{user?.age ? `${user.age} yrs` : "Age not specified"}</span>
          <span className="capitalize">{user?.gender || "Not specified"}</span>
        </div>
      </div>
    </article>
  );
};

export default Card;