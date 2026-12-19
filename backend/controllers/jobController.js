const Job = require("../models/job");

// @route GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Keep ownership, identifiers and timestamps under server control.
const editable = ["companyName", "role", "status", "applicationLink",
  "resumeVersion", "appliedDate", "notes"];

function jobFields(body) {
  return Object.fromEntries(Object.entries(body ?? {}).filter(([key]) => editable.includes(key)));
}

// @route POST /api/jobs
const createJob = async (req, res) => {
  try {
    const job = await Job.create({ ...jobFields(req.body), user: req.user._id });
    res.status(201).json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @route PUT /api/jobs/:id
const updateJob = async (req, res) => {
  try {
    const changes = jobFields(req.body);
    if (!Object.keys(changes).length) {
      return res.status(400).json({ message: "Provide at least one editable field" });
    }
    const updatedJob = await Job.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      changes,
      { new: true, runValidators: true },
    );
    if (!updatedJob) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.status(200).json(updatedJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @route DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.status(200).json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route GET /api/jobs/stats
const getJobStats = async (req, res) => {
  try {
    const stats = await Job.aggregate([
      { $match: { user: req.user._id } }, // only this user's jobs
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    res.status(200).json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getJobs, createJob, updateJob, deleteJob, getJobStats };
