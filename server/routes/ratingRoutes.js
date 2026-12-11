const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = require('../middleware/authMiddleware');

const {
    addOrUpdateRating,
    getRecipeRatings
} = require('../controllers/ratingController');

// Optional authentication
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.id).select('-password');
        }

        next();
    } catch (error) {
        next();
    }
};

router.get('/:recipeId', optionalAuth, getRecipeRatings);
router.post('/:recipeId', protect, addOrUpdateRating);

module.exports = router;