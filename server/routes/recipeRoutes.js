const express = require('express');

const router = express.Router();

const protect = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const {
    createRecipe,
    getAllRecipes,
    getFollowingFeed,
    getRecipeById,
    updateRecipe,
    deleteRecipe,
    toggleLikeRecipe
} = require('../controllers/recipeController');


// GET ALL RECIPES
router.get('/', getAllRecipes);


// GET PERSONALIZED FEED
router.get('/feed', protect, getFollowingFeed);


// LIKE OR UNLIKE A RECIPE
router.post('/:id/like', protect, toggleLikeRecipe);


// UPLOAD RECIPE IMAGE
router.post(
    '/upload-image',
    protect,
    upload.single('image'),
    (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'Please select an image.'
                });
            }

            res.status(200).json({
                success: true,
                message: 'Image uploaded successfully!',
                imageUrl: req.file.path
            });

        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);


// CREATE RECIPE
router.post('/', protect, createRecipe);


// GET SINGLE RECIPE
router.get('/:id', getRecipeById);


// UPDATE RECIPE
router.put('/:id', protect, updateRecipe);


// DELETE RECIPE
router.delete('/:id', protect, deleteRecipe);


module.exports = router;