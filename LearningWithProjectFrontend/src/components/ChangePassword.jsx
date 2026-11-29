import React, { useState } from "react";
import axios from "axios";
import { base_url } from "../utils/constants.js";
import { toast, Bounce, ToastContainer,Flip} from "react-toastify";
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
      const response = await axios.post(
        base_url + "/profile/updatePassword",
        updatePass,
        {
          withCredentials: true,
        },
      );
toast.success("updated succesfully", {
position: "top-right",
autoClose: 2000,
hideProgressBar: false,
closeOnClick: false,
pauseOnHover: true,
draggable: true,
progress: undefined,
theme: "light",
transition: Flip,
});
    setIsEditing(null);
      console.log(response);
    } catch (err) {
       setIsEditing("passwordUpdate");
        if (err.response.status == 400) {
        toast.error(err.response?.data.message, {
          position: "top-right",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: false,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "light",
          transition: Bounce,
        });
      } else {
        toast.error(err.response?.data.message, {
          position: "top-right",
          autoClose: 2000,
          hideProgressBar: false,
          closeOnClick: false,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "light",
          transition: Bounce,
        });
      }
    }
  };
  return (
    <div className="bg-[#0B0D10] text-[#E6EAF0] min-h-[90vh] flex justify-center items-center p-6">
      <form
        onSubmit={handleSubmit}
        className="bg-[#161B22] border border-[#2A313B] w-full max-w-md rounded-xl shadow-xl p-6 sm:p-8 space-y-4"
      >
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#E6EAF0]">Change Password</h1>
          <p className="mt-1 text-xs text-[#9AA4B2]">Update your password to keep your account secure.</p>
        </div>

        <div>
          <label className="block mb-1.5 text-xs font-medium text-[#9AA4B2]">Old Password</label>

          <input
            type="password"
            name="oldPassword"
            value={updatePass.oldPassword || ""}
            onChange={handleChange}
            placeholder="Enter old password"
            className="w-full rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-2 text-xs text-[#E6EAF0] placeholder:text-[#717C8A] focus:border-[#4F6BED] focus:outline-none"
            required
          />
        </div>

        <div>
          <label className="block mb-1.5 text-xs font-medium text-[#9AA4B2]">New Password</label>

          <input
            type="password"
            name="newPassword"
            value={updatePass.newPassword || ""}
            onChange={handleChange}
            placeholder="Enter new password"
            className="w-full rounded-lg border border-[#2A313B] bg-[#11151B] px-3.5 py-2 text-xs text-[#E6EAF0] placeholder:text-[#717C8A] focus:border-[#4F6BED] focus:outline-none"
            required
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => setIsEditing(null)}
            className="cursor-pointer flex-1 rounded-lg border border-[#2A313B] bg-[#11151B] hover:bg-[#1C222B] text-[#E6EAF0] py-2 text-xs font-medium transition-colors"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="cursor-pointer flex-1 rounded-lg bg-[#4F6BED] hover:bg-[#405BD0] text-white py-2 text-xs font-medium transition-colors"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChangePassword;
