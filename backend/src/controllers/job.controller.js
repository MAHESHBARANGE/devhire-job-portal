// Import Job model (MongoDB collection)
const { default: mongoose } = require("mongoose");
const Job = require("../models/job.model");

/**
 * ================================
 * Recruiter creates a new job
 * ================================
 * - Only logged-in recruiters can access this
 * - Saves job data in the database
 */
exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({
      title: req.body.title, // Job title
      description: req.body.description, // Job description
      skillsRequired: req.body.skillsRequired, // Skills array
      experienceRequired: req.body.experienceRequired, // Experience in years
      location: req.body.location, // Job location
      salary: req.body.salary, // Salary range
      employmentType: req.body.employmentType, // Full-time / Part-time
      jobType: req.body.jobType, // Remote / Onsite / Hybrid
      recruiterId: req.user.id, // Logged-in recruiter ID
    });

    // Job created successfully
    res.status(201).json(job);
  } catch (err) {
    // Validation or DB error
    res.status(400).json({ message: err.message });
  }
};

/**
 * ================================
 * Public job list (Job Seeker)
 * ================================
 * - Anyone can access this
 * - Shows only OPEN and ACTIVE jobs
 */
exports.getAllJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      status: "open", // Only open jobs
      isActive: true, // Only active jobs
    }).populate(
      "recruiterId", // Replace recruiterId with recruiter data
      "name" // Fetch only recruiter name
    );

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * =======================================
 * Get single job by ID (Recruiter - Edit)
 * =======================================
 * - Used when recruiter edits a job
 * - Recruiter can only access THEIR job
 */
exports.getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Job ID" });
    }

    const job = await Job.findById(id);

    // ✅ Job not found
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.status(200).json(job);
  } catch (error) {
    console.error("Get Job Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/**
 * =================================
 * Get all jobs posted by recruiter
 * =================================
 * - Used for recruiter dashboard
 * - Shows only active jobs
 */
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({
      recruiterId: req.user.id, // Logged-in recruiter
      isActive: true, // Exclude closed jobs
    }).sort({ createdAt: -1 }); // Newest jobs first

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ================================
 * Update job (Recruiter only)
 * ================================
 * - Recruiter can update only their job
 */
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id, // Job ID
        recruiterId: req.user.id, // Security check
      },
      req.body, // Updated data
      { new: true } // Return updated job
    );

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

/**
 * ================================
 * Delete job (Soft delete)
 * ================================
 * - Job is NOT removed from DB
 * - Job is marked as closed and inactive
 */
exports.deleteJob = async (req, res) => {
  const job = await Job.findOneAndUpdate(
    {
      _id: req.params.id, // Job ID
      recruiterId: req.user.id, // Only owner can delete
    },
    {
      status: "closed", // Job closed
      isActive: false, // Hide from public list
    },
    { new: true }
  );

  if (!job) {
    return res.status(404).json({ message: "Job not found" });
  }

  res.json({ message: "Job closed successfully" });
};
