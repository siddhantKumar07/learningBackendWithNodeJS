import validator from "validator";

export const loginValidation = (formData) => {
  if (!formData.email?.trim() || !formData.password) {
    return "Please fill in both email and password.";
  }
  if (!validator.isEmail(formData.email.trim())) {
    return "Please enter a valid email address.";
  }
  if (formData.password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  return null;
};

export const registerValidation = (formData) => {
  const username = formData.username?.trim() || "";
  const email = formData.email?.trim() || "";
  const password = formData.password || "";

  if (!username || !email || !password) {
    return "Please fill in all fields.";
  }
  if (username.length < 3 || username.length > 20) {
    return "Username must be between 3 and 20 characters.";
  }
  if (!validator.isEmail(email)) {
    return "Please enter a valid email address.";
  }
  if (password.length < 8 || !validator.isStrongPassword(password)) {
    return "Password must be 8+ chars and include uppercase, lowercase, number, and symbol.";
  }
  return null;
};
