import React from "react";
import { motion as Motion } from "framer-motion";
import { useSelector } from "react-redux";
import { Heart, X } from "lucide-react";

const Card = ({ user, show = false, size }) => {
  const storedUser = useSelector((store) => store.user);

  const firstName = user?.firstName || storedUser?.firstName || "";
  const lastName = user?.lastName || storedUser?.lastName || "";

  return (
    <article
      className={`group relative overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] shadow-xl ${size}`}
      style={{ contain: "layout paint", willChange: "transform" }}
    >
      <img
        src={user?.photoUrl}
        alt={`${firstName} ${lastName}`}
        draggable="false"
        loading="eager"
        className="absolute inset-0 h-full w-full select-none object-cover"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/50 to-transparent" />

      {show && (
        <div className="absolute left-3 right-3 top-3 flex justify-between">
          <div className="flex items-center gap-1.5 rounded-md border border-[#22A06B]/40 bg-[#161B22]/90 px-2.5 py-1 text-xs font-semibold text-[#22A06B] backdrop-blur-sm">
            <Heart size={14} />
            Interested
          </div>

          <div className="flex items-center gap-1.5 rounded-md border border-[#D9534D]/40 bg-[#161B22]/90 px-2.5 py-1 text-xs font-semibold text-[#D9534D] backdrop-blur-sm">
            Skip
            <X size={14} />
          </div>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5 text-[#E6EAF0]">
        <h2 className="text-xl font-bold capitalize tracking-tight text-[#E6EAF0]">
          {firstName} {lastName}
        </h2>

        {user?.about && (
          <p className="mt-1 line-clamp-2 text-xs text-[#9AA4B2]">
            {user.about}
          </p>
        )}

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {Array.isArray(user?.skills) && user.skills.length > 0 ? (
            user.skills.slice(0, 5).map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="rounded-md border border-[#2A313B] bg-[#161B22]/90 px-2 py-0.5 text-[11px] font-medium text-[#E6EAF0]"
              >
                {skill}
              </span>
            ))
          ) : (
            <span className="text-xs text-[#717C8A]">No skills listed</span>
          )}
        </div>

        <div className="mt-3 flex justify-between border-t border-[#2A313B] pt-2.5 text-xs text-[#9AA4B2]">
          <span>{user?.age ? `${user.age} yrs` : "Age not specified"}</span>
          <span className="capitalize">{user?.gender || "Not specified"}</span>
        </div>
      </div>
    </article>
  );
};

export default Card;