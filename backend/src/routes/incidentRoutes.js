const express = require('express');
const auth = require('../middleware/auth');
const c = require('../controllers/incidentController');

const router = express.Router();
router.use(auth);

router.get('/', c.list);
router.get('/export', c.exportCsv);
router.patch('/:id', c.updateStatus);
router.post('/:id/notes', c.addNote);

module.exports = router;
