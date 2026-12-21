import mongoose from "mongoose";

const deploymentSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  version: { type: String, required: true, trim: true, maxlength: 30 },
  environment: { type: String, enum: ["Development", "Testing", "Production"], required: true },
  status: { type: String, enum: ["Pending", "In Progress", "Successful", "Failed"], default: "Pending" },
  notes: { type: String, trim: true, maxlength: 1000, default: "" },
  deployedAt: { type: Date, default: Date.now },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("Deployment", deploymentSchema);
