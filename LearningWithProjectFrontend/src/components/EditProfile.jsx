import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { toast, Bounce, ToastContainer } from "react-toastify";
import { ImagePlus, Save, X } from "lucide-react";
import Card from "./Card.jsx";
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
    skills: Array.isArray(user?.skills) ? user.skills.join(", ") : "",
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

    payload.append("age", formData.age);
    payload.append("gender", formData.gender);
    payload.append("about", formData.about);

    formData.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean)
      .forEach((skill) => payload.append("skills", skill));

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

      toast.success("Profile updated successfully", {
        position: "top-right",
        autoClose: 1800,
        theme: "dark",
        transition: Bounce,
      });
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed", {
        position: "top-right",
        autoClose: 2200,
        theme: "dark",
        transition: Bounce,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#2A313B] bg-[#11151B] px-3 py-2 text-xs text-[#E6EAF0] placeholder:text-[#717C8A] outline-none transition-colors duration-150 focus:border-[#4F6BED]";

  const previewUser = {
    ...user,
    ...formData,
    photoUrl: preview,
    skills: formData.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean),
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
                required
                min="13"
                max="100"
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">
                Gender
              </span>
              <select
                required
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="" className="bg-[#161B22]">
                  Select gender
                </option>
                <option value="Male" className="bg-[#161B22]">
                  Male
                </option>
                <option value="Female" className="bg-[#161B22]">
                  Female
                </option>
                <option value="Other" className="bg-[#161B22]">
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

          <label className="block mt-4">
            <span className="mb-1.5 block text-xs font-medium text-[#9AA4B2]">
              Skills
            </span>
            <input
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="React, Node.js, MongoDB"
              className={inputClass}
            />
            <span className="mt-1 block text-[11px] text-[#717C8A]">
              Separate skills with commas.
            </span>
          </label>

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

      <ToastContainer />
    </main>
  );
};

export default EditProfile;
