import { useCallback, useState } from "react";
import { interviewContext } from "./interviewContext.js";
import {
  deleteInterviewReportById,
  generateInterviewReport,
  generateResumePdf,
  getAllInterviewReportsOfLoggedInUser,
  getInterviewReportById,
} from "./services/interview.api.js";

const InterviewProvider = ({ children }) => {
  const [report, setReport] = useState(null);
  const [reports, setReports] = useState([]);
  const [hasFetchedReports, setHasFetchedReports] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [loadingReports, setLoadingReports] = useState(false);
  const [downloadingPdfId, setDownloadingPdfId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);

  const clearError = useCallback(() => setError(null), []);

  const fetchReports = useCallback(async () => {
    setLoadingReports(true);
    setError(null);
    try {
      const response = await getAllInterviewReportsOfLoggedInUser();
      const list = response?.reports ?? [];
      setReports(list);
      setHasFetchedReports(true);
      return list;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoadingReports(false);
    }
  }, []);

  const fetchReportById = useCallback(async (interviewId) => {
    if (!interviewId) return null;
    setLoadingReport(true);
    setError(null);
    try {
      const response = await getInterviewReportById(interviewId);
      setReport(response?.report ?? null);
      return response?.report ?? null;
    } catch (err) {
      setReport(null);
      setError(err.message);
      return null;
    } finally {
      setLoadingReport(false);
    }
  }, []);

  const generateReport = useCallback(
    async ({ resume, selfDescription, jobDescription }) => {
      setGenerating(true);
      setError(null);
      try {
        const response = await generateInterviewReport({
          resume,
          selfDescription,
          jobDescription,
        });
        const newReport = response?.report;
        if (newReport) {
          setReport(newReport);
          setReports((prev) => [newReport, ...prev.filter((r) => r._id !== newReport._id)]);
        }
        return newReport;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setGenerating(false);
      }
    },
    []
  );

  const deleteReport = useCallback(async (interviewId) => {
    setDeletingId(interviewId);
    setError(null);
    try {
      await deleteInterviewReportById(interviewId);
      setReports((prev) => prev.filter((item) => item._id !== interviewId));
      setReport((prev) => (prev?._id === interviewId ? null : prev));
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setDeletingId(null);
    }
  }, []);

  const generatePdf = useCallback(async (interviewId, titleSlug = "resume") => {
    setDownloadingPdfId(interviewId);
    setError(null);
    try {
      const blobData = await generateResumePdf(interviewId);
      const safeName = titleSlug
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      const url = window.URL.createObjectURL(
        new Blob([blobData], { type: "application/pdf" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `${safeName || "interview"}_tailored_resume.pdf`
      );
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setDownloadingPdfId(null);
    }
  }, []);

  const resetInterviewState = useCallback(() => {
    setReport(null);
    setReports([]);
    setHasFetchedReports(false);
    setError(null);
  }, []);

  return (
    <interviewContext.Provider
      value={{
        report,
        reports,
        hasFetchedReports,
        generating,
        loadingReport,
        loadingReports,
        downloadingPdfId,
        deletingId,
        error,
        clearError,
        fetchReports,
        fetchReportById,
        generateReport,
        deleteReport,
        generatePdf,
        resetInterviewState,
      }}
    >
      {children}
    </interviewContext.Provider>
  );
};

export default InterviewProvider;
