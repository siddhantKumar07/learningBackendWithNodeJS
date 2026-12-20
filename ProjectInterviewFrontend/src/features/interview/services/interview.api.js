import axios from "axios";
import { baseUrl } from "../../../utils/constants.js";

const api = axios.create({
  baseURL: baseUrl,
  withCredentials: true,
});

function extractErrorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

export async function generateInterviewReport({
  resume,
  selfDescription,
  jobDescription,
}) {
  try {
    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("selfDescription", selfDescription);
    formData.append("jobDescription", jobDescription);

    const response = await api.post("/interview", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to generate report"), {
      cause: error,
    });
  }
}

export const getInterviewReportById = async (interviewId) => {
  try {
    const response = await api.get(`/interview/report/${interviewId}`);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to load report"), {
      cause: error,
    });
  }
};

export const getAllInterviewReportsOfLoggedInUser = async () => {
  try {
    const response = await api.get("/interview");
    return response.data;
  } catch (error) {
    if (error?.response?.status === 404) {
      return { reports: [] };
    }
    throw new Error(extractErrorMessage(error, "Failed to fetch reports"), {
      cause: error,
    });
  }
};

export const deleteInterviewReportById = async (interviewId) => {
  try {
    const response = await api.delete(`/interview/report/${interviewId}`);
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to delete report"), {
      cause: error,
    });
  }
};

export const generateResumePdf = async (interviewId) => {
  try {
    const response = await api.post(
      `/interview/resume/pdf/${interviewId}`,
      {},
      { responseType: "blob" }
    );
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Failed to generate PDF"), {
      cause: error,
    });
  }
};
