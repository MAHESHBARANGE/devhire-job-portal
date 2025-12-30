const router = require("express").Router();
const { auth } = require("../middleware/auth.middleware");
const recruiterCtrl = require("../controllers/recruiter.controller");

router.get("/stats", auth(["recruiter"]), recruiterCtrl.recruiterStats);
router.get(
  "/applicants/:jobId",
  auth(["recruiter"]),
  recruiterCtrl.viewApplicants
);



module.exports = router;
