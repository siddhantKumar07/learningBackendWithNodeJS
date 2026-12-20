import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "../../../components/Icons.jsx";

const InputAndLable = ({
  label,
  type,
  placeholder,
  name,
  setFormData,
  formData,
  autoComplete,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  const handleChange = (e) => {
    const { name: fieldName, value } = e.target;
    if (setFormData) {
      setFormData((prev) => ({
        ...prev,
        [fieldName]: value,
      }));
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-zinc-300" htmlFor={name}>
        {label}
      </label>
      <div className="relative">
        <input
          onChange={handleChange}
          value={formData[name]}
          required
          autoComplete={autoComplete}
          className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 pr-10 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-indigo-500"
          placeholder={placeholder}
          type={isPassword && showPassword ? "text" : type}
          name={name}
          id={name}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded p-1 text-zinc-400 transition hover:text-zinc-200"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOffIcon className="h-4 w-4" />
            ) : (
              <EyeIcon className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
    </div>
  );
};

export default InputAndLable;
