import React from "react";

const AboutSection = ({ receiver }) => {
  const skills = Array.isArray(receiver?.skills) ? receiver.skills : [];

  return (
    <section className="flex h-full w-full min-w-0 flex-col overflow-y-auto bg-[#11151B] border-l border-[#2A313B] p-5 text-[#E6EAF0]">
      <div className="mb-4 overflow-hidden rounded-lg border border-[#2A313B] bg-[#161B22]">
        <img
          src={receiver?.photoUrl}
          alt={`${receiver?.firstName} profile`}
          className="block h-56 w-full object-cover"
        />
      </div>

      <div className="min-w-0 text-center">
        <h2 className="truncate text-lg font-bold capitalize text-[#E6EAF0]">
          {receiver?.firstName} {receiver?.lastName}
        </h2>

        <p className="mt-1 break-words text-xs leading-relaxed text-[#9AA4B2]">
          {receiver?.about || "No introduction available."}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 divide-x divide-[#2A313B] rounded-lg border border-[#2A313B] bg-[#161B22] py-3">
        <div className="text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#717C8A]">
            Age
          </p>
          <p className="mt-0.5 text-xs font-semibold text-[#E6EAF0]">{receiver?.age || "—"}</p>
        </div>

        <div className="min-w-0 text-center">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#717C8A]">
            Gender
          </p>
          <p className="mt-0.5 truncate px-2 text-xs font-semibold capitalize text-[#E6EAF0]">
            {receiver?.gender || "—"}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="mb-2.5 text-center text-[10px] font-semibold uppercase tracking-wider text-[#717C8A]">
          Skills
        </h3>

        <div className="flex flex-wrap justify-center gap-1.5">
          {skills.length ? (
            skills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="rounded-md border border-[#2A313B] bg-[#1C222B] px-2.5 py-0.5 text-[11px] font-medium text-[#E6EAF0]"
              >
                {skill}
              </span>
            ))
          ) : (
            <span className="text-xs text-[#717C8A]">No skills listed</span>
          )}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;