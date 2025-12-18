const express = require('express');
const router = express.Router();

// Get all users
router.get('/', (req, res) => {
    res.send('Get all users');
});

// Add a new user
router.post('/', (req, res) => {
    res.send('Add a new user');
});

module.exports = router;