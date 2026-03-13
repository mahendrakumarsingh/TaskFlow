const express = require('express');
const { getTeam, getTeamAnalytics, inviteMember } = require('../controllers/teamController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/', getTeam);
router.get('/analytics', getTeamAnalytics);
router.post('/invite', inviteMember);

module.exports = router;
