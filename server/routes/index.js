const express = require('express');
const { projectController, taskController, userController } = require('../controllers');

const router = express.Router();

// Projects
router.get('/projects', projectController.getAll);
router.post('/projects', projectController.create);

// Tasks
router.get('/projects/:projectId/tasks', taskController.getByProject);
router.post('/tasks', taskController.create);
router.put('/tasks/:id', taskController.update);

// Users
router.get('/users', userController.getAll);
router.post('/users', userController.create);

module.exports = router;