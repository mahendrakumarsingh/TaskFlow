const express = require('express');
const { createProject, getProjects, getProject } = require('../controllers/projectController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProject);

module.exports = router;