const Project = require('../models/Project');

const createProject = async (req, res) => {
  try {
    const { title, description, members } = req.body;
    const project = await Project.create({
      title,
      description,
      members: members || [],
      createdBy: req.user._id
    });
    
    await project.populate('members createdBy', 'name email');
    res.status(201).json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [{ createdBy: req.user._id }, { members: req.user._id }]
    }).populate('members createdBy', 'name email');
    
    res.json(projects);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members createdBy', 'name email');
    
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    const isMember = project.members.some(member => member._id.toString() === req.user._id.toString());
    const isCreator = project.createdBy._id.toString() === req.user._id.toString();
    
    if (!isMember && !isCreator) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json(project);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = { createProject, getProjects, getProject };