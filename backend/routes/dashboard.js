import { Router } from "express";
import Project from "../models/Project.js";
import Deployment from "../models/Deployment.js";
import Issue from "../models/Issue.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const owner = req.userId;
    const [totalProjects, totalDeployments, successful, failed, pending, inProgress, openIssues, recentDeployments] = await Promise.all([
      Project.countDocuments({ owner }),
      Deployment.countDocuments({ owner }),
      Deployment.countDocuments({ owner, status: "Successful" }),
      Deployment.countDocuments({ owner, status: "Failed" }),
      Deployment.countDocuments({ owner, status: "Pending" }),
      Deployment.countDocuments({ owner, status: "In Progress" }),
      Issue.countDocuments({ owner, status: { $ne: "Resolved" } }),
      Deployment.find({ owner }).populate("project", "name").sort({ deployedAt: -1 }).limit(6)
    ]);
    res.json({ totalProjects, totalDeployments, successful, failed, pending, inProgress, openIssues, recentDeployments });
  } catch (err) { next(err); }
});

export default router;
