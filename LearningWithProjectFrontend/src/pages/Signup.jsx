import axios from "axios";
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { base_url } from "../utils/constants.js";
import { addUser } from "../utils/userSlice.js";
import validator from "validator";

const Signup = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const currentUser = useSelector((store) => store.user);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (currentUser?._id) {
      navigate("/dashboard", { replace: true });
      return;
    }

    axios
      .get(`${base_url}/profile/view`, { withCredentials: true })
      .then((res) => {
        if (res.data?.user) {
          dispatch(addUser(res.data.user));
          navigate("/dashboard", { replace: true });
        }
      })
      .catch(() => {
        // Not authenticated, stay on signup
      });
  }, [currentUser?._id, navigate, dispatch]);

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    emailId: "",
    password: "",
    age: "",
    gender: "",
    image: null,
    skills: "",
    about: "",
  });
 const validateData =(emailId, password, age) => {
 
  if(!validator.isEmail(emailId)){
    toast.error("Please enter a valid email address");
    return false;
  }

  if(!validator.isStrongPassword(password, {minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1})){
    toast.error("Password must be at least 8 characters long and contain at least one lowercase letter, one uppercase letter, one number, and one symbol");
    return false;
  }

  if(!validator.isInt(age, {min: 13, max: 120})){
    toast.error("Age must be a number between 13 and 120");
    return false;
  }
  return true;
}

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    setData((prev) => ({
      ...prev,
      [name]: type === "file" ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
 
    if (!validateData(data.emailId, data.password, data.age)) {
      setIsLoading(false);
      return;
    }

    const checkedData = {
      ...data,
      skills: data.skills
        ? data.skills.split(",").map((skill) => skill.trim())
        : [],
    };

    const formData = new FormData();

    Object.entries(checkedData).forEach(([key, value]) => {
      if (key === "skills") {
        value.forEach((skill) => formData.append("skills", skill));
      } else if (value !== null && value !== "") {
        formData.append(key, value);
      }
    });

    try {
      await axios.post(`${base_url}/signUp`, formData, {
        withCredentials: true,
      });

      toast.success("Account created successfully! Please sign in.");

      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to create account");
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#222634] bg-[#12151F] px-3.5 py-2 text-xs text-[#F1F4F9] placeholder:text-[#6C7484] transition-all duration-150 focus:border-[#E8602E] focus:outline-none focus:ring-1 focus:ring-[#E8602E]";

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#000000] px-4 py-8 text-[#F1F4F9] font-body selection:bg-[#E8602E]/30 selection:text-white">
      {/* Background subtle geometric line grid */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.03] [background-image:linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#E8602E]/10 blur-[120px]" />

      <section className="relative grid w-full max-w-4xl overflow-hidden rounded-2xl border border-[#222634] bg-[#0A0C11] shadow-[0_25px_60px_rgba(0,0,0,0.6)] md:grid-cols-[0.85fr_1.5fr]">
        <div className="hidden border-r border-[#222634] bg-[#0E1017] p-8 text-[#F1F4F9] md:flex md:flex-col md:justify-between">
          <div>
            <div className="mb-6 flex items-center">
              <img
                src="/devcollab-logo.png"
                alt="DevCollab"
                className="h-8 w-auto object-contain brightness-110"
              />
            </div>
            <div className="inline-flex items-center gap-2 border border-[#E8602E]/40 bg-[#E8602E]/10 px-3 py-1 text-[11px] font-bold font-mono tracking-wider text-[#E8602E] uppercase rounded-full mb-3">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E]" />
              JOIN THE SQUAD
            </div>
            <h1 className="text-2xl font-bold tracking-tight font-display text-white">
              Create an account
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-[#9FA7B6]">
              Join a community of developers collaborating on real-world projects and workspaces.
            </p>
          </div>

          <div className="space-y-3 border-t border-[#222634] pt-6 text-xs text-[#9FA7B6]">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
              <span>Showcase your developer profile & skills</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E8602E]" />
              <span>Collaborate with project teams</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 bg-[#0A0C11]">
          <div className="mb-4">
            <h2 className="text-xl font-bold tracking-tight font-display text-white">Sign up</h2>
            <p className="mt-1 text-xs text-[#9FA7B6]">
              Fill in your details to create your developer profile.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {([
              ["First name", "firstName", "text", "John"],
              ["Last name", "lastName", "text", "Doe"],
              ["Email", "emailId", "email", "you@example.com"],
              ["Password", "password", "password", "Create password"],
              ["Age", "age", "number", "24"],
            ]).map(([label, name, type, placeholder]) => (
              <label key={name} className="block">
                <span className="mb-1 block text-xs font-semibold text-[#9FA7B6]">
                  {label}
                </span>

                <input
                  required
                  type={type}
                  name={name}
                  value={data[name]}
                  placeholder={placeholder}
                  onChange={handleChange}
                  className={inputClass}
                />
              </label>
            ))}

            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#9FA7B6]">
                Gender
              </span>

              <select
                required
                name="gender"
                value={data.gender}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="" className="bg-[#12151F]">
                  Select gender
                </option>
                <option value="Male" className="bg-[#12151F]">
                  Male
                </option>
                <option value="Female" className="bg-[#12151F]">
                  Female
                </option>
                <option value="Other" className="bg-[#12151F]">
                  Other
                </option>
              </select>
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-[#9FA7B6]">
                Profile photo
              </span>

              <input
                required
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
                className="w-full rounded-xl border border-[#222634] bg-[#12151F] p-1.5 text-xs text-[#9FA7B6] file:mr-3 file:rounded-lg file:border-0 file:bg-[#1C202C] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#F1F4F9] hover:file:bg-[#252B3B]"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-[#9FA7B6]">
                Skills
              </span>

              <input
                type="text"
                name="skills"
                value={data.skills}
                placeholder="React, Node.js, MongoDB"
                onChange={handleChange}
                className={inputClass}
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-semibold text-[#9FA7B6]">
                About
              </span>

              <textarea
                name="about"
                rows="2"
                value={data.about}
                placeholder="Brief developer bio..."
                onChange={handleChange}
                className={`${inputClass} resize-none`}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-5 flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#E8602E] to-[#C94717] py-3 text-xs font-bold text-white shadow-lg shadow-[#E8602E]/25 transition-all duration-150 hover:shadow-[#E8602E]/40 active:scale-95 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <span className="loading loading-spinner loading-xs mr-2" />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </button>

          <p className="mt-5 text-center text-xs text-[#9FA7B6]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-[#E8602E] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      </section>
    </main>
  );
};

export default Signup;
