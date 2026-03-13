const Task = require('../models/Task');
const Project = require('../models/Project');

const getOverview = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [{ createdBy: req.user._id }, { members: req.user._id }]
        }).select('_id');
        const projectIds = projects.map(p => p._id);
        const activeProjects = projects.length;

        const tasks = await Task.find({ project: { $in: projectIds } });
        const totalCompleted = tasks.filter(t => t.status === 'Completed').length;

        // Simulate team efficiency logic
        const teamEfficiency = tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;
        const growthRate = 12.5;

        res.json({ totalCompleted, growthRate, activeProjects, teamEfficiency });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getTrend = async (req, res) => {
    try {
        // Return mock data for the 4-week trend per design
        const data = [
            { name: 'WEEK 1', completed: 15 },
            { name: 'WEEK 2', completed: 25 },
            { name: 'WEEK 3', completed: 10 },
            { name: 'WEEK 4', completed: 45 }
        ];
        res.json(data);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getTopPerformers = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [{ createdBy: req.user._id }, { members: req.user._id }]
        }).select('_id');
        const projectIds = projects.map(p => p._id);

        const tasks = await Task.find({ project: { $in: projectIds }, status: 'Completed' })
            .populate('assignedTo', 'name email');

        const userTasksCount = {};
        for (let t of tasks) {
            if (t.assignedTo) {
                const userId = t.assignedTo._id.toString();
                if (!userTasksCount[userId]) {
                    userTasksCount[userId] = {
                        id: userId,
                        name: t.assignedTo.name,
                        completedTasks: 0,
                        role: 'Product Designer',
                        successRate: 90 + Math.floor(Math.random() * 10)
                    };
                }
                userTasksCount[userId].completedTasks++;
            }
        }

        const performers = Object.values(userTasksCount)
            .sort((a, b) => b.completedTasks - a.completedTasks)
            .slice(0, 3);

        res.json(performers);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getOverview, getTrend, getTopPerformers };
