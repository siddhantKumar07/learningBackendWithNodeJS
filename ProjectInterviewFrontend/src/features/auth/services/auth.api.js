import axios from "axios";
import { baseUrl } from "../../../utils/constants.js";

const authClient = axios.create({
  baseURL: baseUrl,
  withCredentials: true,
});

export async function RegisterApi({ username, email, password }) {
  try {
    const response = await authClient.post("/auth/register", {
      username,
      email,
      password,
    });
    return response?.data;
  } catch (err) {
    const message =
      err?.response?.data?.message || err?.message || "Registration failed";
    throw new Error(message, { cause: err });
  }
}

export async function LoginApi({ email, password }) {
  try {
    const response = await authClient.post("/auth/login", {
      email,
      password,
    });
    return response?.data;
  } catch (err) {
    const message =
      err?.response?.data?.message || err?.message || "Login failed";
    throw new Error(message, { cause: err });
  }
}

export async function LogoutApi() {
  try {
    const response = await authClient.get("/auth/logout");
    return response?.data;
  } catch (err) {
    const message =
      err?.response?.data?.message || err?.message || "Logout failed";
    throw new Error(message, { cause: err });
  }
}

export async function GetProfile() {
  try {
    const response = await authClient.get("/auth/profile");
    return response?.data;
  } catch {
    return null;
  }
}
