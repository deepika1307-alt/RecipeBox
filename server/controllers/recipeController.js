const Recipe = require('../models/Recipe');
const User = require('../models/User');

// CREATE RECIPE
const createRecipe = async (req, res) => {
    try {
        const {
            title,
            description,
            image,
            ingredients,
            instructions,
            category,
            tags,
            cookingTime,
            difficulty,
            servings
        } = req.body;

        if (
            !title ||
            !description ||
            !ingredients?.length ||
            !instructions?.length ||
            !category ||
            !cookingTime
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required recipe details.'
            });
        }

        const recipe = await Recipe.create({
            title,
            description,
            image,
            ingredients,
            instructions,
            category,
            tags,
            cookingTime,
            difficulty,
            servings,
            author: req.user._id
        });

        res.status(201).json({
            success: true,
            message: 'Recipe created successfully!',
            recipe
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL RECIPES
const getAllRecipes = async (req, res) => {
    try {
        const recipes = await Recipe.find()
            .populate('author', 'name username profilePicture')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: recipes.length,
            recipes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET PERSONALIZED FEED
const getFollowingFeed = async (req, res) => {
    try {
        // Find the currently logged-in user
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        // Get IDs of users being followed
        const followingIds = user.following || [];

        // Find recipes created by followed users
        const recipes = await Recipe.find({
            author: { $in: followingIds }
        })
            .populate('author', 'name username profilePicture')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: recipes.length,
            recipes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET SINGLE RECIPE
const getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id)
            .populate('author', 'name username profilePicture');

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        res.status(200).json({
            success: true,
            recipe
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// UPDATE RECIPE
const updateRecipe = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        if (recipe.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only update your own recipes.'
            });
        }

        const allowedFields = [
            'title',
            'description',
            'image',
            'ingredients',
            'instructions',
            'category',
            'tags',
            'cookingTime',
            'difficulty',
            'servings'
        ];

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                recipe[field] = req.body[field];
            }
        });

        const updatedRecipe = await recipe.save();

        res.status(200).json({
            success: true,
            message: 'Recipe updated successfully!',
            recipe: updatedRecipe
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// DELETE RECIPE
const deleteRecipe = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        if (recipe.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only delete your own recipes.'
            });
        }

        await recipe.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Recipe deleted successfully!'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// LIKE OR UNLIKE A RECIPE
const toggleLikeRecipe = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        const userId = req.user._id;

        const alreadyLiked = recipe.likes.some(
            (id) => id.toString() === userId.toString()
        );

        if (alreadyLiked) {
            recipe.likes.pull(userId);
        } else {
            recipe.likes.addToSet(userId);
        }

        await recipe.save();

        res.status(200).json({
            success: true,
            message: alreadyLiked
                ? 'Recipe unliked successfully!'
                : 'Recipe liked successfully!',
            likesCount: recipe.likes.length,
            isLiked: !alreadyLiked
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    createRecipe,
    getAllRecipes,
    getFollowingFeed,
    getRecipeById,
    updateRecipe,
    deleteRecipe,
    toggleLikeRecipe
};