import axios from "axios";
import React, { useState, useEffect } from "react";
import { Bounce, ToastContainer, toast } from "react-toastify";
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
    toast.error("Please enter a valid email address", {
      position: "top-right",
      autoClose: 2000,
      transition: Bounce,
    });
    return false;
  }

  if(!validator.isStrongPassword(password, {minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1})){
    toast.error("Password must be at least 8 characters long and contain at least one lowercase letter, one uppercase letter, one number, and one symbol", {
      position: "top-right",
      autoClose: 2000,
      transition: Bounce,
    });
    return false;
  }

  if(!validator.isInt(age, {min: 13, max: 120})){
    toast.error("Age must be a number between 13 and 120", {
      position: "top-right",
      autoClose: 2000,
      transition: Bounce,
    });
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

      toast.success("😍 Account created successfully!", {
        position: "top-right",
        autoClose: 1800,
        transition: Bounce,
      });

      setTimeout(() => navigate("/login"), 1800);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to create account", {
        position: "top-right",
        autoClose: 2000,
        transition: Bounce,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-[#2A313B] bg-[#11151B] px-3 py-1.5 text-xs text-[#E6EAF0] placeholder:text-[#717C8A] transition-colors duration-150 focus:border-[#4F6BED] focus:outline-none";

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#0B0D10] px-4 py-8 text-[#E6EAF0]">
      <section className="relative grid w-full max-w-4xl overflow-hidden rounded-xl border border-[#2A313B] bg-[#161B22] shadow-2xl md:grid-cols-[0.85fr_1.5fr]">
        <div className="hidden border-r border-[#2A313B] bg-[#11151B] p-8 text-[#E6EAF0] md:flex md:flex-col md:justify-between">
          <div>
            <div className="mb-6 flex items-center">
              <img
                src="/devcollab-logo.png"
                alt="DevCollab"
                className="h-8 w-auto object-contain"
              />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#E6EAF0]">
              Create an account
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-[#9AA4B2]">
              Join a community of developers collaborating on real-world projects and workspaces.
            </p>
          </div>

          <div className="space-y-3 border-t border-[#2A313B] pt-6 text-xs text-[#9AA4B2]">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22A06B]" />
              <span>Showcase your developer profile & skills</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4F6BED]" />
              <span>Collaborate with project teams</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8">
          <div className="mb-4">
            <h2 className="text-xl font-bold tracking-tight text-[#E6EAF0]">Sign up</h2>
            <p className="mt-1 text-xs text-[#9AA4B2]">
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
                <span className="mb-1 block text-xs font-medium text-[#9AA4B2]">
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
              <span className="mb-1 block text-xs font-medium text-[#9AA4B2]">
                Gender
              </span>

              <select
                required
                name="gender"
                value={data.gender}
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

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#9AA4B2]">
                Profile photo
              </span>

              <input
                required
                type="file"
                name="image"
                accept="image/*"
                onChange={handleChange}
                className="w-full rounded-lg border border-[#2A313B] bg-[#11151B] p-1.5 text-xs text-[#9AA4B2] file:mr-3 file:rounded-md file:border-0 file:bg-[#1C222B] file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#E6EAF0] hover:file:bg-[#2A313B]"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="mb-1 block text-xs font-medium text-[#9AA4B2]">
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
              <span className="mb-1 block text-xs font-medium text-[#9AA4B2]">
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
            className="mt-4 flex w-full items-center justify-center rounded-lg bg-[#4F6BED] py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#405BD0] disabled:opacity-50"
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

          <p className="mt-4 text-center text-xs text-[#9AA4B2]">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-[#4F6BED] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      </section>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
        transition={Bounce}
      />
    </main>
  );
};

export default Signup;
