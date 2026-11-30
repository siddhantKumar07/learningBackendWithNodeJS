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
    <main className="flex h-full min-h-0 w-full items-start justify-center bg-[#000000] p-3 sm:p-6 overflow-y-auto font-body selection:bg-[#E8602E]/30 selection:text-white">
      <section className="flex w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#222634] bg-[#0A0C11] shadow-2xl lg:flex-row my-auto">
        <aside className="flex w-full shrink-0 flex-col items-center justify-center border-b border-[#222634] bg-[#0E1017] p-8 text-center lg:w-[32%] lg:border-b-0 lg:border-r">
          <div className="mx-auto mb-4 h-28 w-28 rounded-full border-2 border-[#E8602E]/40 p-1 bg-[#12151F]">
            <img
              src={user.photoUrl}
              alt={`${user.firstName} ${user.lastName}`}
              loading="eager"
              decoding="async"
              className="h-full w-full rounded-full object-cover"
            />
          </div>

          <h1 className="text-xl font-bold font-display capitalize text-white">
            {user.firstName} {user.lastName}
          </h1>

          <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-[#9FA7B6]">
            <Mail size={13} className="text-[#E8602E]" />
            {user.emailId}
          </p>

          <div className="mt-6 grid w-full grid-cols-2 rounded-xl border border-[#222634] bg-[#12151F] text-xs">
            <div className="p-3 border-r border-[#222634]">
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6C7484]">
                Age
              </p>
              <p className="mt-1 font-bold text-white">{user.age || "—"}</p>
            </div>

            <div className="p-3">
              <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6C7484]">
                Gender
              </p>
              <p className="mt-1 font-bold capitalize text-white">{user.gender || "—"}</p>
            </div>
          </div>
        </aside>

        <section className="min-h-0 flex-1 overflow-y-auto p-6 sm:p-8 bg-[#0A0C11]">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold font-display tracking-tight text-white">
                Profile Information
              </h2>
              <p className="mt-1 text-xs text-[#9FA7B6]">
                Your personal details, bio, and developer skillset.
              </p>
            </div>

            <div className="hidden rounded-xl border border-[#222634] bg-[#12151F] p-2 text-[#E8602E] sm:block">
              <UserRound size={18} />
            </div>
          </div>

          <div className="mb-6 rounded-xl border border-[#222634] bg-[#12151F] p-4">
            <div className="mb-2 flex items-center gap-2">
              <UserRound size={15} className="text-[#E8602E]" />
              <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-white">About</h3>
            </div>
            <p className="text-xs leading-relaxed text-[#9FA7B6]">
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
                className={`rounded-xl border border-[#222634] bg-[#12151F] p-3 ${
                  index === 4 ? "sm:col-span-2" : ""
                }`}
              >
                <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#6C7484]">
                  {label}
                </p>
                <p className="mt-1 truncate text-xs font-semibold capitalize text-white">
                  {value || "—"}
                </p>
              </div>
            ))}
          </div>

          <div className="mb-6">
            <div className="mb-2 flex items-center gap-2">
              <BriefcaseBusiness size={15} className="text-[#E8602E]" />
              <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-white">Skills</h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {user.skills?.length ? (
                user.skills.map((skill, index) => (
                  <span
                    key={`${skill}-${index}`}
                    className="rounded-lg border border-[#222634] bg-[#151821] px-2.5 py-1 text-xs font-mono font-medium text-white"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-xs text-[#6C7484]">No skills added yet.</p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 border-t border-[#222634] pt-5">
            <button
              onClick={() => setIsEditing("profileUpdate")}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E8602E] to-[#C94717] px-4 py-2 text-xs font-bold text-white shadow-md shadow-[#E8602E]/25 transition-all hover:shadow-[#E8602E]/40 active:scale-95 cursor-pointer"
            >
              Edit profile
            </button>

            <button
              onClick={() => setIsEditing("passwordUpdate")}
              className="flex items-center gap-2 rounded-xl border border-[#222634] bg-[#12151F] px-4 py-2 text-xs font-semibold text-[#F1F4F9] transition-all hover:bg-[#151821] active:scale-95 cursor-pointer"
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
