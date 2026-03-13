const User = require('../models/User');
const Project = require('../models/Project');

const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, email, avatar } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name, email, avatar },
            { new: true, runValidators: true }
        ).select('-password');
        res.json(user);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id);

        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) return res.status(400).json({ message: 'Invalid current password' });

        user.password = newPassword;
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updatePreferences = async (req, res) => {
    try {
        if (req.body.language) req.user.language = req.body.language;
        if (req.body.notifications) {
            req.user.notifications = { ...req.user.notifications, ...req.body.notifications };
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: { language: req.body.language, notifications: req.body.notifications } },
            { new: true }
        ).select('-password');

        res.json(user);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateTheme = async (req, res) => {
    try {
        const { theme } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { theme },
            { new: true }
        ).select('-password');

        res.json(user);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const updateWorkspaceSettings = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { workspace: req.body },
            { new: true }
        ).select('-password');

        res.json(user);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const deleteWorkspace = async (req, res) => {
    try {
        // A mock workspace deletion feature for demonstration (mostly deleting projects/tasks created by user)
        await Project.deleteMany({ createdBy: req.user._id });
        // Keep user account but reset workspace flags if handled at higher tier.
        res.json({ message: 'Workspace deleted permanently.' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    getProfile,
    updateProfile,
    changePassword,
    updatePreferences,
    updateTheme,
    updateWorkspaceSettings,
    deleteWorkspace
};
