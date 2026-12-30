const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");
const { requireCsrf } = require("../middleware/csrf");

const router = express.Router();

// GET /api/tasks?status=Pending&search=report
router.get("/", async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = { owner: req.user._id };

    if (status && status !== "All") filter.status = status;
    if (search) filter.title = { $regex: search.trim(), $options: "i" };

    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

// GET /api/tasks/:id
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    next(error);
  }
});

// POST /api/tasks
router.post("/", requireCsrf, async (req, res, next) => {
  try {
    const { title, description = "", status = "Pending", dueDate = null } = req.body;
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ message: "A task title is required" });
    }

    const task = await Task.create({
      owner: req.user._id,
      title: title.trim(),
      description,
      status,
      dueDate: dueDate || null
    });
    res.status(201).json(task);
  } catch (error) {
    next(error);
  }
});

// PUT /api/tasks/:id
router.put("/:id", requireCsrf, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const updates = {};
    ["title", "description", "status", "dueDate"].forEach((key) => {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) {
        updates[key] = req.body[key];
      }
    });
    if (typeof updates.title === "string") updates.title = updates.title.trim();

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      updates,
      {
        returnDocument: "after",
        runValidators: true
      }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", requireCsrf, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }
    const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted successfully", id: task._id });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
