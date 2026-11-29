import axios from "axios";

export const base_url =
  location.hostname === "localhost"
    ? "http://localhost:3000"
    : "https://learningbackendwithnodejs.onrender.com";

// Attach token and credentials to all axios requests globally
axios.interceptors.request.use((config) => {
  config.withCredentials = true;
  const token = localStorage.getItem("token");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
