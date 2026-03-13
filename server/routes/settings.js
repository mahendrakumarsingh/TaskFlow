const express = require('express');
const {
    getProfile,
    updateProfile,
    changePassword,
    updatePreferences,
    updateTheme,
    updateWorkspaceSettings,
    deleteWorkspace
} = require('../controllers/settingsController');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/upload-avatar', (req, res) => res.json({ message: 'Avatar upload mock success', url: 'https://via.placeholder.com/150' }));
router.put('/change-password', changePassword);
router.put('/preferences', updatePreferences);
router.put('/theme', updateTheme);
router.put('/workspace', updateWorkspaceSettings);
router.delete('/workspace', deleteWorkspace);

module.exports = router;
