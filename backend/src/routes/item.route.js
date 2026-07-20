const express = require('express');
const router = express.Router();
const { getAll, create, update, remove } = require('../controllers/item.controller');
const authMiddleware = require('../middleware/auth.middleware');

// Semua route dilindungi oleh JWT middleware
router.use(authMiddleware);

router.get('/', getAll);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
