const { User, Project, Task } = require('../models');

const projectController = {
  async getAll(req, res) {
    try {
      const projects = await Project.find().populate('owner');
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    try {
      const project = new Project(req.body);
      await project.save();
      await project.populate('owner');
      req.io.emit('projectCreated', project);
      res.status(201).json(project);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
};

const taskController = {
  async getByProject(req, res) {
    try {
      const tasks = await Task.find({ project: req.params.projectId }).populate('assignedTo');
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    try {
      const task = new Task(req.body);
      await task.save();
      await task.populate('assignedTo');
      req.io.emit('taskCreated', task);
      res.status(201).json(task);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },

  async update(req, res) {
    try {
      const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('assignedTo');
      req.io.emit('taskUpdated', task);
      res.json(task);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
};

const userController = {
  async getAll(req, res) {
    try {
      const users = await User.find();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },

  async create(req, res) {
    try {
      const user = new User(req.body);
      await user.save();
      res.status(201).json(user);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
};

module.exports = { projectController, taskController, userController };