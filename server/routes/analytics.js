const express = require('express');
const { getOverview, getTrend, getTopPerformers } = require('../controllers/analyticsController');
const auth = require('../middleware/auth');

const router = express.Router();

router.use(auth);

router.get('/overview', getOverview);
router.get('/trend', getTrend);
router.get('/top-performers', getTopPerformers);

module.exports = router;
