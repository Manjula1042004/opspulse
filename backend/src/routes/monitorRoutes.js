const express = require('express');
const auth = require('../middleware/auth');
const c = require('../controllers/monitorController');

const router = express.Router();
router.use(auth); // every route below needs login

router.get('/', c.list);
router.post('/', c.create);
router.get('/:id', c.details);
router.patch('/:id', c.update);
router.post('/:id/check', c.checkNow);
router.delete('/:id', c.remove);

module.exports = router;
