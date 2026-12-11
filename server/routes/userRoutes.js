const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    toggleSavedRecipe,
    getSavedRecipes,
    toggleFollowUser,
    getUserProfile
} = require('../controllers/userController');


// SAVE OR UNSAVE A RECIPE
router.post('/saved/:recipeId', protect, toggleSavedRecipe);


// GET ALL SAVED RECIPES
router.get('/saved', protect, getSavedRecipes);


// FOLLOW OR UNFOLLOW A USER
router.post('/follow/:userId', protect, toggleFollowUser);


// GET USER PROFILE
router.get('/:userId', getUserProfile);


module.exports = router;