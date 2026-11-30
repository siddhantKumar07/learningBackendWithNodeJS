import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { ImagePlus, Save, X } from "lucide-react";
import Card from "./Card.jsx";
import SkillInput from "./SkillInput.jsx";
import { base_url } from "../utils/constants.js";
import { addUser } from "../utils/userSlice.js";

const EditProfile = ({ user, setIsEditing }) => {
  const dispatch = useDispatch();

  const [isSaving, setIsSaving] = useState(false);
  const [preview, setPreview] = useState(user?.photoUrl || "");

  const [formData, setFormData] = useState({
    age: user?.age || "",
    gender: user?.gender || "",
    about: user?.about || "",
    skills: Array.isArray(user?.skills) ? user.skills : [],
    image: null,
  });

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleChange = (event) => {
    const { name, value, files, type } = event.target;

    if (type === "file") {
      const file = files?.[0];
      if (!file) return;

      setFormData((previous) => ({ ...previous, image: file }));
      setPreview(URL.createObjectURL(file));
      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);

    const payload = new FormData();

    // Only append fields that have values (partial editing)
    if (formData.age !== "" && formData.age !== undefined && formData.age !== null) {
      payload.append("age", formData.age);
    }
    if (formData.gender) {
      payload.append("gender", formData.gender);
    }
    if (formData.about !== undefined) {
      payload.append("about", formData.about);
    }

    formData.skills.forEach((skill) => payload.append("skills", skill));

    if (formData.image) {
      payload.append("image", formData.image);
    }

    try {
      const response = await axios.patch(
        `${base_url}/profile/edit`,
        payload,
        { withCredentials: true },
      );

      dispatch(addUser(response.data.updatedUser));
      setIsEditing("");
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#222634] bg-[#12151F] px-3.5 py-2 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] transition-all duration-150 focus:border-[#E8602E] focus:outline-none focus:ring-1 focus:ring-[#E8602E]";

  const previewUser = {
    ...user,
    ...formData,
    photoUrl: preview,
    skills: formData.skills,
  };

  return (
    <main className="flex h-full min-h-0 w-full items-center justify-center overflow-y-auto bg-[#0B0D10] p-4 text-[#E6EAF0] sm:p-8">
      <section className="grid w-full max-w-5xl gap-6 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#2A313B] bg-[#161B22] p-6 sm:p-8 shadow-xl"
        >
          <div className="mb-6">
            <h1 className="text-xl font-bold tracking-tight text-[#E6EAF0]">Edit Profile</h1>
            <p className="mt-1 text-xs text-[#9AA4B2]">
              Update your personal details and skills showcase.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">
                Age
              </span>
              <input
                min="13"
                max="120"
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                placeholder="e.g. 24"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">
                Gender
              </span>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="" className="bg-[#161B22]">
                  Select gender (optional)
                </option>
                <option value="male" className="bg-[#161B22]">
                  Male
                </option>
                <option value="female" className="bg-[#161B22]">
                  Female
                </option>
                <option value="other" className="bg-[#161B22]">
                  Other
                </option>
              </select>
            </label>
          </div>

          <label className="block mt-4">
            <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">
              Profile photo
            </span>
            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-[#2A313B] bg-[#11151B] p-3 transition-colors hover:border-[#4F6BED]">
              <ImagePlus size={18} className="text-[#4F6BED]" />
              <span className="text-xs text-[#9AA4B2]">
                Choose a new profile photo
              </span>
              <input
                hidden
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
              />
            </label>
          </label>

          <label className="block mt-4">
            <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">
              About
            </span>
            <textarea
              rows={3}
              name="about"
              value={formData.about}
              onChange={handleChange}
              placeholder="Tell people about yourself"
              className={`${inputClass} resize-none`}
            />
          </label>

          <div className="mt-4">
            <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">
              Skills
            </span>
            <SkillInput
              value={formData.skills}
              onChange={(newSkills) =>
                setFormData((prev) => ({ ...prev, skills: newSkills }))
              }
              maxSkills={10}
              placeholder="Search CS skills (e.g. React, Python, Docker)..."
            />
            <span className="mt-1 block text-[11px] text-[#717C8A]">
              Select from Computer Science skills or type a custom skill and press Enter.
            </span>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => setIsEditing("")}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[#2A313B] bg-[#11151B] px-4 py-2 text-xs font-medium text-[#E6EAF0] transition-colors hover:bg-[#1C222B]"
            >
              <X size={15} />
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#4F6BED] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#405BD0] disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={15} />
                  Save changes
                </>
              )}
            </button>
          </div>
        </form>

        <aside className="hidden items-center justify-center lg:flex">
          <Card
            user={previewUser}
            size="h-[min(65vh,35rem)] w-[min(22rem,90vw)]"
          />
        </aside>
      </section>
    </main>
  );
};

export default EditProfile;
