const express = require('express');
const router = express.Router();

// Get recommendations
router.get('/', (req, res) => {
    res.send('Get recommendations');
});

module.exports = router;