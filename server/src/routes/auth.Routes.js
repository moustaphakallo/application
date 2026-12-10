const express = require('express');
const auth = require('../middleware/auth');
const { register, login, me } = require('../controllers/auth.Controller');

const router = express.Router();
router.post('/register', register);
router.post('/login', login);
router.get('/me', auth, me);

module.exports = router;
