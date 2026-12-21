import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500, default: "" },
  technology: { type: String, trim: true, maxlength: 100, default: "MERN" },
  environment: { type: String, enum: ["Development", "Testing", "Production"], default: "Development" },
  status: { type: String, enum: ["Active", "On Hold", "Completed"], default: "Active" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("Project", projectSchema);
