const express = require('express');
const { createTask, getTasks, getAllTasks, updateTask, deleteTask } = require('../controllers/taskController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.post('/', createTask);
router.get('/', getAllTasks);
router.get('/:projectId', getTasks);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;