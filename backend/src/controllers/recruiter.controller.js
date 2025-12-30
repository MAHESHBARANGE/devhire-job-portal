// Import Job and Application models (MongoDB collections)
const Job = require("../models/job.model");
const Application = require("../models/application.model");

/**
 * ======================================
 * Recruiter Dashboard Statistics API
 * ======================================
 * This API provides summary data for the recruiter dashboard
 * such as total jobs, active jobs, and total applications.
 */
exports.recruiterStats = async (req, res) => {
  try {
    // 1️⃣ Count total jobs posted by the logged-in recruiter
    const totalJobs = await Job.countDocuments({
      recruiterId: req.user.id,
    });

    // 2️⃣ Count only ACTIVE jobs (jobs not closed)
    const activeJobs = await Job.countDocuments({
      recruiterId: req.user.id,
      isActive: true,
    });

    // 3️⃣ Get all job IDs posted by this recruiter
    // We only select _id to reduce data load
    const recruiterJobIds = await Job.find({
      recruiterId: req.user.id,
    }).select("_id");

    // 4️⃣ Count total applications across all recruiter's jobs
    // `$in` checks if application.jobId exists in recruiter's job IDs
    const totalApplications = await Application.countDocuments({
      jobId: {
        $in: recruiterJobIds.map((job) => job._id),
      },
    });

    // 5️⃣ Send dashboard statistics to frontend
    res.json({
      totalJobs,
      activeJobs,
      totalApplications,
    });
  } catch (err) {
    // 6️⃣ Handle server or database errors
    res.status(500).json({ message: err.message });
  }
};

/**
 * ======================================
 * View Applicants for a Specific Job
 * ======================================
 * - Only the recruiter who posted the job can see applicants
 * - Used in "View Applicants" page
 */
exports.viewApplicants = async (req, res) => {
  try {
    // 1️⃣ Verify that the job exists and belongs to this recruiter
    const job = await Job.findOne({
      _id: req.params.jobId,     // Job ID from URL
      recruiterId: req.user.id,  // Security check
    });

    // If job does not exist or recruiter doesn't own it
    if (!job) {
      return res
        .status(404)
        .json({ message: "Job not found or not yours" });
    }

    // 2️⃣ Fetch all applications for this job
    // Populate jobSeekerId to get user details instead of only ID
    const apps = await Application.find({
      jobId: job._id,
    }).populate(
      "jobSeekerId",   // Reference field
      "name email"     // Fields to fetch
    );

    // 3️⃣ Send applicants list to frontend
    res.json(apps);
  } catch (err) {
    // 4️⃣ Handle errors
    res.status(500).json({ message: err.message });
  }
};
