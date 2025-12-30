const router = require("express").Router();
const { auth } = require("../middleware/auth.middleware");
const appCtrl = require("../controllers/application.controller");

router.post("/apply", auth(["jobseeker"]), appCtrl.applyJob);
router.get("/my", auth(["jobseeker"]), appCtrl.myApplications);
router.get("/stats", auth(["jobseeker"]), appCtrl.jobSeekerStats);
router.get("/check/:jobId", auth(["jobseeker"]), appCtrl.checkApplied);
// routes/application.routes.js
router.get(
  "/:jobId",
  auth(["recruiter"]),
  appCtrl.getAllApplication
);

router.patch(
  "/:id/status",
  auth(["recruiter"]),
  appCtrl.updateApplicationStatus
);

module.exports = router;
