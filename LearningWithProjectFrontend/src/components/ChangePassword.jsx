import React, { useState } from "react";
import axios from "axios";
import { base_url } from "../utils/constants.js";
import toast from "react-hot-toast";

const ChangePassword = ({ setIsEditing }) => {
  const [updatePass, setupdatePass] = useState({});

  const handleChange = (e) => {
    setupdatePass((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        base_url + "/profile/updatePassword",
        updatePass,
        {
          withCredentials: true,
        },
      );
      toast.success("Password updated successfully");
      setIsEditing(null);
    } catch (err) {
      setIsEditing("passwordUpdate");
      toast.error(err.response?.data?.message || "Failed to update password");
    }
  };

  return (
    <div className="bg-[#000000] text-[#F1F4F9] min-h-[90vh] flex justify-center items-center p-6 font-body selection:bg-[#E8602E]/30 selection:text-white">
      <form
        onSubmit={handleSubmit}
        className="bg-[#0A0C11] border border-[#222634] w-full max-w-md rounded-2xl shadow-2xl p-6 sm:p-8 space-y-4"
      >
        <div>
          <h1 className="text-xl font-bold font-display tracking-tight text-white">Change Password</h1>
          <p className="mt-1 text-xs text-[#9FA7B6]">Update your password to keep your account secure.</p>
        </div>

        <div>
          <label className="block mb-1.5 text-xs font-semibold text-[#9FA7B6]">Old Password</label>

          <input
            type="password"
            name="oldPassword"
            value={updatePass.oldPassword || ""}
            onChange={handleChange}
            placeholder="Enter old password"
            className="w-full rounded-xl border border-[#222634] bg-[#12151F] px-3.5 py-2 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] focus:border-[#E8602E] focus:outline-none focus:ring-1 focus:ring-[#E8602E]"
            required
          />
        </div>

        <div>
          <label className="block mb-1.5 text-xs font-semibold text-[#9FA7B6]">New Password</label>

          <input
            type="password"
            name="newPassword"
            value={updatePass.newPassword || ""}
            onChange={handleChange}
            placeholder="Enter new password"
            className="w-full rounded-xl border border-[#222634] bg-[#12151F] px-3.5 py-2 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] focus:border-[#E8602E] focus:outline-none focus:ring-1 focus:ring-[#E8602E]"
            required
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setIsEditing(null)}
            className="cursor-pointer flex-1 rounded-xl border border-[#222634] bg-[#12151F] hover:bg-[#151821] text-[#F1F4F9] py-2.5 text-xs font-semibold transition-all active:scale-95"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="cursor-pointer flex-1 rounded-xl bg-gradient-to-r from-[#E8602E] to-[#C94717] hover:shadow-md hover:shadow-[#E8602E]/25 text-white py-2.5 text-xs font-bold transition-all active:scale-95"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
