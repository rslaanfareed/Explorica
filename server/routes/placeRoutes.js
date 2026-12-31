
const express = require('express');
const { searchPlaces } = require('../controllers/placeController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/search', searchPlaces);

module.exports = router;
