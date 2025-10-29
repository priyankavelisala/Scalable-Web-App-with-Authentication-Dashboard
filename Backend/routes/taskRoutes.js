import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import Task from "../models/taskModel.js";

const router = express.Router();

//  Get all tasks
router.get("/", protect, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user._id });
    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

//  Create new task
router.post("/", protect, async (req, res) => {
  try {
    const { title, description } = req.body;
    const newTask = new Task({ title, description, userId: req.user._id });
    await newTask.save();
    res.json({ task: newTask });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

//  Update task
router.put("/:id", protect, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

//  Delete task
router.delete("/:id", protect, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
