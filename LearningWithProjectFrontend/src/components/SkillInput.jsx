import React, { useState, useRef, useEffect } from "react";
import { X, Plus, Sparkles, Check } from "lucide-react";
import { SORTED_CS_SKILLS } from "../utils/skillsData.js";

/**
 * Reusable Computer Science Skills Autocomplete Input
 * @param {Array<string>} value - Array of currently selected skills
 * @param {Function} onChange - Callback returning updated array of skills
 * @param {number} maxSkills - Maximum allowable skills (default 10)
 * @param {string} placeholder - Input placeholder
 */
const SkillInput = ({
  value = [],
  onChange,
  maxSkills = 10,
  placeholder = "Search or select CS skills (e.g. React, Python, Docker)...",
  className = "",
}) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const skillsList = Array.isArray(value) ? value : [];

  // Filter skills based on user typing
  const filteredSkills = query.trim()
    ? SORTED_CS_SKILLS.filter(
        (skill) =>
          skill.toLowerCase().includes(query.toLowerCase().trim()) &&
          !skillsList.some((s) => s.toLowerCase() === skill.toLowerCase())
      ).slice(0, 8)
    : SORTED_CS_SKILLS.filter(
        (skill) => !skillsList.some((s) => s.toLowerCase() === skill.toLowerCase())
      ).slice(0, 10);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleAddSkill = (skillToAdd) => {
    const trimmed = skillToAdd.trim();
    if (!trimmed) return;
    if (skillsList.length >= maxSkills) return;

    if (!skillsList.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onChange([...skillsList, trimmed]);
    }
    setQuery("");
    setIsOpen(false);
  };

  const handleRemoveSkill = (skillToRemove) => {
    onChange(skillsList.filter((s) => s.toLowerCase() !== skillToRemove.toLowerCase()));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (filteredSkills.length > 0) {
        handleAddSkill(filteredSkills[0]);
      } else if (query.trim()) {
        handleAddSkill(query.trim());
      }
    } else if (e.key === "Backspace" && !query && skillsList.length > 0) {
      handleRemoveSkill(skillsList[skillsList.length - 1]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Selected skill chips & search input box */}
      <div
        onClick={() => setIsOpen(true)}
        className="flex min-h-[42px] flex-wrap items-center gap-1.5 rounded-xl border border-[#222634] bg-[#12151F] p-2 transition-all duration-150 focus-within:border-[#E8602E] focus-within:ring-1 focus-within:ring-[#E8602E]"
      >
        {skillsList.map((skill) => (
          <span
            key={skill}
            className="flex items-center gap-1 rounded-lg border border-[#E8602E]/30 bg-[#E8602E]/10 px-2.5 py-1 text-xs font-mono font-medium text-[#F1F4F9]"
          >
            {skill}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveSkill(skill);
              }}
              className="text-[#9FA7B6] hover:text-[#EF4444] transition-colors p-0.5"
            >
              <X size={12} />
            </button>
          </span>
        ))}

        {skillsList.length < maxSkills ? (
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            onKeyDown={handleKeyDown}
            placeholder={skillsList.length === 0 ? placeholder : "Type to add more..."}
            className="min-w-[140px] flex-1 bg-transparent px-1.5 py-0.5 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] outline-none"
          />
        ) : null}
      </div>

      {/* Floating Suggestions Dropdown Box */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-y-auto rounded-xl border border-[#222634] bg-[#0A0C11] p-1.5 shadow-2xl">
          <div className="flex items-center justify-between px-2.5 py-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#6C7484] border-b border-[#222634]/60 mb-1">
            <span>Computer Science Skills</span>
            <span>{skillsList.length}/{maxSkills} selected</span>
          </div>

          {filteredSkills.length > 0 ? (
            <div className="space-y-0.5">
              {filteredSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleAddSkill(skill);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-[#F1F4F9] hover:bg-[#151821] hover:text-white transition-colors text-left"
                >
                  <span className="font-medium">{skill}</span>
                  <Plus size={13} className="text-[#E8602E]" />
                </button>
              ))}
            </div>
          ) : query.trim() ? (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleAddSkill(query.trim());
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[#E8602E] hover:bg-[#151821] transition-colors text-left"
            >
              <span>Add custom skill &quot;{query.trim()}&quot;</span>
              <Plus size={14} />
            </button>
          ) : (
            <p className="px-2.5 py-2 text-center text-xs text-[#6C7484]">
              All suggested skills selected
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default SkillInput;
