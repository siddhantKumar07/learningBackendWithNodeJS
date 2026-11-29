import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Mail, UserRound, LockKeyhole, BriefcaseBusiness } from "lucide-react";
import EditProfile from "../components/EditProfile.jsx";
import ChangePassword from "../components/ChangePassword.jsx";

const Profile = () => {
  const user = useSelector((store) => store.user);
  const [isEditing, setIsEditing] = useState("");

  if (!user) return null;

  if (isEditing === "profileUpdate") {
    return <EditProfile user={user} setIsEditing={setIsEditing} />;
  }

  if (isEditing === "passwordUpdate") {
    return <ChangePassword setIsEditing={setIsEditing} />;
  }

  return (
    <main className="flex h-full min-h-0 w-full items-center justify-center bg-[#0B0D10] p-4 text-[#E6EAF0] sm:p-6 overflow-y-auto">
      <section className="flex h-full max-h-[760px] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] shadow-xl lg:flex-row">
        <aside className="flex w-full shrink-0 flex-col items-center justify-center border-b border-[#2A313B] bg-[#11151B] p-8 text-center lg:w-[32%] lg:border-b-0 lg:border-r">
          <div className="mx-auto mb-4 h-28 w-28 rounded-full border-2 border-[#2A313B] p-1">
            <img
              src={user.photoUrl}
              alt={`${user.firstName} ${user.lastName}`}
              loading="eager"
              decoding="async"
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <h1 className="text-xl font-bold capitalize text-[#E6EAF0]">
            {user.firstName} {user.lastName}
          </h1>

          <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-[#9AA4B2]">
            <Mail size={13} />
            {user.emailId}
          </p>

          <div className="mt-6 grid w-full grid-cols-2 rounded-lg border border-[#2A313B] bg-[#161B22] text-xs">
            <div className="p-3 border-r border-[#2A313B]">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#717C8A]">
                Age
              </p>
              <p className="mt-1 font-semibold text-[#E6EAF0]">{user.age || "—"}</p>
            </div>

            <div className="p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#717C8A]">
                Gender
              </p>
              <p className="mt-1 font-semibold capitalize text-[#E6EAF0]">{user.gender || "—"}</p>
            </div>
          </div>
        </aside>

        <section className="min-h-0 flex-1 overflow-y-auto p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#E6EAF0]">
                Profile Information
              </h2>
              <p className="mt-1 text-xs text-[#9AA4B2]">
                Your personal details, bio, and developer skillset.
              </p>
            </div>

            <div className="hidden rounded-lg border border-[#2A313B] bg-[#11151B] p-2 text-[#4F6BED] sm:block">
              <UserRound size={18} />
            </div>
          </div>

          <div className="mb-6 rounded-lg border border-[#2A313B] bg-[#11151B] p-4">
            <div className="mb-2 flex items-center gap-2">
              <UserRound size={15} className="text-[#4F6BED]" />
              <h3 className="text-xs font-semibold text-[#E6EAF0]">About</h3>
            </div>
            <p className="text-xs leading-relaxed text-[#9AA4B2]">
              {user.about || "No introduction added yet."}
            </p>
          </div>

          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            {([
              ["First name", user.firstName],
              ["Last name", user.lastName],
              ["Age", user.age],
              ["Gender", user.gender],
              ["Email", user.emailId],
            ]).map(([label, value], index) => (
              <div
                key={label}
                className={`rounded-lg border border-[#2A313B] bg-[#11151B] p-3 ${
                  index === 4 ? "sm:col-span-2" : ""
                }`}
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#717C8A]">
                  {label}
                </p>
                <p className="mt-1 truncate text-xs font-medium capitalize text-[#E6EAF0]">
                  {value || "—"}
                </p>
              </div>
            ))}
          </div>

          <div className="mb-6">
            <div className="mb-2 flex items-center gap-2">
              <BriefcaseBusiness size={15} className="text-[#4F6BED]" />
              <h3 className="text-xs font-semibold text-[#E6EAF0]">Skills</h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {user.skills?.length ? (
                user.skills.map((skill, index) => (
                  <span
                    key={`${skill}-${index}`}
                    className="rounded-md border border-[#2A313B] bg-[#1C222B] px-2.5 py-1 text-xs font-medium text-[#E6EAF0]"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-[#717C8A]">No skills added yet.</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[#2A313B] pt-5">
            <button
              onClick={() => setIsEditing("profileUpdate")}
              className="flex items-center gap-2 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#405BD0]"
            >
              Edit profile
            </button>

            <button
              onClick={() => setIsEditing("passwordUpdate")}
              className="flex items-center gap-2 rounded-lg border border-[#2A313B] bg-[#11151B] px-4 py-2 text-xs font-medium text-[#E6EAF0] transition-colors duration-150 hover:bg-[#1C222B]"
            >
              <LockKeyhole size={14} />
              Change password
            </button>
          </div>
        </section>
      </section>
    </main>
  );
};

export default Profile;
