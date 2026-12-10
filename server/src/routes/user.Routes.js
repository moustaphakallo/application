const express = require('express');
const auth = require('../middleware/auth');
const { lookup } = require('../controllers/user.Controller');

const router = express.Router();
router.get('/lookup', auth, lookup);

module.exports = router;
