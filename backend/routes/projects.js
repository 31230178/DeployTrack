import { Router } from "express";
import Project from "../models/Project.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const projects = await Project.find({ owner: req.userId }).sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, description, technology, environment, status } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: "Project name is required." });
    const project = await Project.create({ name, description, technology, environment, status, owner: req.userId });
    res.status(201).json(project);
  } catch (err) { next(err); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!project) return res.status(404).json({ message: "Project not found." });
    res.json(project);
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!project) return res.status(404).json({ message: "Project not found." });
    await (await import("../models/Deployment.js")).default.deleteMany({ project: project._id, owner: req.userId });
    res.json({ message: "Project and its deployment records deleted." });
  } catch (err) { next(err); }
});

export default router;
