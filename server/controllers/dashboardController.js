const Task = require('../models/Task');
const Project = require('../models/Project');

const getDashboardOverview = async (req, res) => {
    try {
        const projects = await Project.find({
            $or: [{ createdBy: req.user._id }, { members: req.user._id }]
        })
            .sort({ updatedAt: -1 })
            .limit(4);

        const allProjects = await Project.find({
            $or: [{ createdBy: req.user._id }, { members: req.user._id }]
        }).select('_id');
        const projectIds = allProjects.map(p => p._id);

        const tasks = await Task.find({ project: { $in: projectIds } });
        const totalProjects = allProjects.length;
        const tasksDone = tasks.filter(t => t.status === 'Completed').length;
        const teamEfficiency = tasks.length > 0 ? Math.round((tasksDone / tasks.length) * 100) : 0;

        // Weekly Productivity Mock
        const weeklyProductivity = [
            { name: 'MON', tasks: Math.floor(Math.random() * 10) + 2 },
            { name: 'TUE', tasks: Math.floor(Math.random() * 10) + 2 },
            { name: 'WED', tasks: Math.floor(Math.random() * 10) + 2 },
            { name: 'THU', tasks: Math.floor(Math.random() * 10) + 2 },
            { name: 'FRI', tasks: Math.floor(Math.random() * 10) + 2 },
            { name: 'SAT', tasks: Math.floor(Math.random() * 5) },
            { name: 'SUN', tasks: Math.floor(Math.random() * 5) }
        ];

        // Recent Activity Mock
        const recentActivity = [
            { id: 1, text: `${req.user.name || 'System'} logged in to TaskFlow`, time: 'Just now', icon: 'history_edu' },
            { id: 2, text: `Sarah checked off 'Update design system'`, time: '45 mins ago', icon: 'task_alt' },
            { id: 3, text: `Marco added you to 'Marketing Campaign'`, time: '2 hours ago', icon: 'group_add' }
        ];

        const recentProjects = projects.map(p => ({
            _id: p._id,
            title: p.title,
            progress: Math.floor(Math.random() * 80) + 20, // Mock progress
            updatedAt: p.updatedAt
        }));

        res.json({
            totalProjects,
            tasksDone,
            teamEfficiency,
            recentProjects,
            weeklyProductivity,
            recentActivity
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = { getDashboardOverview };
