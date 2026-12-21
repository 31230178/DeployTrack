import { Router } from "express";
import Deployment from "../models/Deployment.js";
import Project from "../models/Project.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", async (req, res, next) => {
  try {
    const filter = { owner: req.userId };
    if (req.query.status) filter.status = req.query.status;
    if (req.query.project) filter.project = req.query.project;
    const deployments = await Deployment.find(filter).populate("project", "name").sort({ deployedAt: -1 });
    res.json(deployments);
  } catch (err) { next(err); }
});

router.post("/", async (req, res, next) => {
  try {
    const { project, version, environment, status, notes, deployedAt } = req.body;
    if (!project || !version?.trim() || !environment) {
      return res.status(400).json({ message: "Project, version and environment are required." });
    }
    const ownedProject = await Project.findOne({ _id: project, owner: req.userId });
    if (!ownedProject) return res.status(404).json({ message: "Project not found." });
    const deployment = await Deployment.create({
      project, version, environment, status, notes, deployedAt, owner: req.userId
    });
    res.status(201).json(await deployment.populate("project", "name"));
  } catch (err) { next(err); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const update = {};
    for (const key of ["version", "environment", "status", "notes", "deployedAt"]) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    const deployment = await Deployment.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId }, update, { new: true, runValidators: true }
    ).populate("project", "name");
    if (!deployment) return res.status(404).json({ message: "Deployment not found." });
    res.json(deployment);
  } catch (err) { next(err); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const deployment = await Deployment.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!deployment) return res.status(404).json({ message: "Deployment not found." });
    const Issue = (await import("../models/Issue.js")).default;
    await Issue.deleteMany({ deployment: deployment._id, owner: req.userId });
    res.json({ message: "Deployment and related issues deleted." });
  } catch (err) { next(err); }
});

export default router;
