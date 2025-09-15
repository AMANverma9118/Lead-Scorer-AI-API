const mongoose =require('mongoose');

const LeadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String },
  company: { type: String },
  industry: { type: String },
  location: { type: String },
  linkedin_bio: { type: String },
  score: { type: Number },
  intent: { type: String, enum: ['High', 'Medium', 'Low'] },
  reasoning: { type: String },
}, { timestamps: true });

const Lead = mongoose.model('Lead', LeadSchema);
module.exports = Lead;