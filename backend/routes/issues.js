import { Router } from "express";
import Issue from "../models/Issue.js";
import Deployment from "../models/Deployment.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const issues = await Issue.find({ owner: req.userId }).populate({
      path: "deployment", select: "version project", populate: { path: "project", select: "name" }
    }).sort({ createdAt: -1 });
    res.json(issues);
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const { deployment, title, description, priority } = req.body;
    if (!deployment || !title?.trim() || !description?.trim()) {
      return res.status(400).json({ message: "Deployment, title and description are required." });
    }
    const ownedDeployment = await Deployment.findOne({ _id: deployment, owner: req.userId });
    if (!ownedDeployment) return res.status(404).json({ message: "Deployment not found." });
    const issue = await Issue.create({ deployment, title, description, priority, owner: req.userId });
    res.status(201).json(await issue.populate({
      path: "deployment", select: "version project", populate: { path: "project", select: "name" }
    }));
  } catch (err) { next(err); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const update = {};
    for (const key of ["title", "description", "priority", "status"]) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    const issue = await Issue.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId }, update, { new: true, runValidators: true }
    ).populate("deployment", "version");
    if (!issue) return res.status(404).json({ message: "Issue not found." });
    res.json(issue);
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const issue = await Issue.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!issue) return res.status(404).json({ message: "Issue not found." });
    res.json({ message: "Issue deleted." });
  } catch (err) { next(err); }
});

export default router;
