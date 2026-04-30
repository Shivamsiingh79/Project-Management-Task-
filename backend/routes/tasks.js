const express = require('express');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Create Task (Admin Only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, description, project, assignedTo, deadline } = req.body;
    const task = await Task.create({
      title,
      description,
      project,
      assignedTo,
      deadline,
      createdBy: req.user._id
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get Tasks
// Admin sees all, Member sees assigned
router.get('/', protect, async (req, res) => {
  try {
    const { projectId } = req.query;
    let filter = {};
    if (projectId) filter.project = projectId;

    if (req.user.role !== 'admin') {
      filter.assignedTo = req.user._id;
    }

    const tasks = await Task.find(filter)
      .populate('project', 'name')
      .populate('assignedTo', 'name email');
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update Task
// Member can update status only, Admin can update anything
router.put('/:id', protect, async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (req.user.role !== 'admin') {
      if (!task.assignedTo || !task.assignedTo.equals(req.user._id)) {
        return res.status(403).json({ message: 'Not authorized to update this task' });
      }
      // Member can only update status
      task.status = req.body.status || task.status;
      await task.save();
    } else {
      // Admin can update anything
      task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    }

    // Return populated task
    const updatedTask = await Task.findById(task._id)
      .populate('project', 'name')
      .populate('assignedTo', 'name email');
    
    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete Task (Admin Only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
