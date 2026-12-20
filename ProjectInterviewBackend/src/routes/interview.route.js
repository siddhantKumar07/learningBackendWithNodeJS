const express = require("express");
const { authMiddleware } = require("../middleware/authMiddleware");
const { generateInterviewReportController, getInterviewReportController, getAllInterviewReportsOfLoggedInUserController, deleteInterviewReportController, generateResumePdfController} = require("../controllers/interviewController");
const multer =require("multer")
const interviewRouter = express.Router();


// Set up multer for file uploads
const upload = multer({
    storage:multer.memoryStorage(),
    limits:{
        fileSize:5*1024*1024 // 5mb
    },
})
/**
 * @route POST /api/interview
 * @description This route is used to generate an interview report based on the provided resume, self-description, and job description. It uses the AI service to generate the report and returns it in the response.
 * @access private
 */
interviewRouter.post("/",authMiddleware,upload.single("resume"),generateInterviewReportController)


/**
 * @route GET /api/interview/report/:interviewId
 * @description This route is used to retrieve a previously generated interview report by its ID. It returns the report in the response.
 * @access private
 */
interviewRouter.get("/report/:interviewId",authMiddleware,getInterviewReportController)

/**
 * @route GET /api/interview
 * @description This route is used to retrieve all previously generated interview reports for the authenticated user. It returns an array of reports in the response.
 * @access private
 */

interviewRouter.get("/",authMiddleware,getAllInterviewReportsOfLoggedInUserController)

/**
 * @route DELETE /api/interview/report/:interviewId
 * @description This route is used to delete a previously generated interview report by its ID.
 * @access private
 */
interviewRouter.delete("/report/:interviewId",authMiddleware,deleteInterviewReportController)

/**
 * @route POST /api/interview/resume/pdf/:interviewId
 * @description This route is used to generate a PDF version of a previously generated interview report by its ID. It returns the PDF file in the response.
 * @access private 
 */
interviewRouter.post("/resume/pdf/:interviewId",authMiddleware,generateResumePdfController)

module.exports = interviewRouter;





