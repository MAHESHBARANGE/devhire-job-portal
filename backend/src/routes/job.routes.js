const router = require("express").Router();
const jobCtrl = require("../controllers/job.controller");
const { auth } = require("../middleware/auth.middleware");

/* Recruiter Routes */
router.post("/", auth(["recruiter"]), jobCtrl.createJob);
router.get("/my-jobs", auth(["recruiter"]), jobCtrl.getMyJobs);
router.put("/:id", auth(["recruiter"]), jobCtrl.updateJob);
router.delete("/:id", auth(["recruiter"]), jobCtrl.deleteJob);

/* Job Seeker Routes */
router.get("/", jobCtrl.getAllJobs);
router.get("/:id", jobCtrl.getJobById);

module.exports = router;
