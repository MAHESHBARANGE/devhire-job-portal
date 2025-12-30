// Import required MongoDB models
const Application = require("../models/application.model");
const Job = require("../models/job.model");
const mongoose = require("mongoose");

/**
 * ======================================
 * Apply for a Job (Job Seeker)
 * ======================================
 * - Allows a logged-in job seeker to apply for an active job
 * - Prevents duplicate applications
 */

exports.applyJob = async (req, res) => {
  try {
    const { jobId } = req.body;

    // Check job exists
    const job = await Job.findOne({ _id: jobId, isActive: true });
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check duplicate application
    const exists = await Application.findOne({
      jobId: jobId,
      jobSeekerId: req.user.id,
    });

    if (exists) {
      return res.status(400).json({ message: "Already applied" });
    }

    // Create application (MATCH SCHEMA)
    await Application.create({
      jobId: jobId,
      jobSeekerId: req.user.id,
      status: "applied",
    });

    res.status(201).json({ message: "Applied successfully" });
  } catch (err) {
    console.error("Apply Job Error:", err);
    res.status(500).json({ message: err.message });
  }
};

/**
 * ======================================
 * Get My Applications (Job Seeker)
 * ======================================
 * - Returns all jobs the logged-in user has applied for
 * - Shows job title & location
 */
exports.myApplications = async (req, res) => {
  try {
    const apps = await Application.find({
      jobSeekerId: req.user.id, // Correct field
    })
      .populate("jobId", "title company location") // Populate jobId field
      .sort({ createdAt: -1 });

    // Optionally rename jobId to job in response
    const result = apps.map((app) => ({
      _id: app._id,
      status: app.status,
      appliedAt: app.createdAt,
      job: app.jobId, // now contains populated job details
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * ======================================
 * Job Seeker Dashboard Statistics
 * ======================================
 * - Used to show dashboard cards
 *   like "Applied Jobs" and "Total Jobs"
 */
exports.jobSeekerStats = async (req, res) => {
  try {
    // 1️⃣ Count how many jobs the user applied for
    const appliedJobs = await Application.countDocuments({
      jobSeekerId: req.user.id, // Correct field
    });

    // 2️⃣ Count total active jobs in the system
    const totalJobs = await Job.countDocuments({
      isActive: true,
    });

    // 3️⃣ Send stats to frontend
    res.json({
      appliedJobs,
      totalJobs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.checkApplied = async (req, res) => {
  const { jobId } = req.params;

  const exists = await Application.findOne({
    jobId,
    jobSeekerId: req.user.id,
  });

  res.json({ applied: !!exists });
};

exports.getAllApplication = async (req, res) => {
  try {
    const { jobId } = req.params;

    // ❗ Validate jobId
    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ message: "Invalid jobId" });
    }

    const applicants = await Application.find({ jobId })
      .populate("jobSeekerId", "fullName email")
      .sort({ createdAt: -1 });

    res.json(applicants);
  } catch (err) {
    console.error("Get Applicants Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/recruiter/applications/:id/status
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const allowedStatuses = ["applied", "shortlisted", "rejected"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    // Update application
    const application = await Application.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    ).populate("jobSeekerId", "fullName email");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json(application);
  } catch (err) {
    console.error("Update Application Status Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
