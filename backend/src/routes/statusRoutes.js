const express = require('express');
const { publicStatus } = require('../controllers/statusController');

const router = express.Router();
router.get('/:slug', publicStatus);

module.exports = router;
