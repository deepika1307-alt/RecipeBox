const Rating = require('../models/Rating');
const Recipe = require('../models/Recipe');

// ADD OR UPDATE RATING
const addOrUpdateRating = async (req, res) => {
    try {
        const { rating } = req.body;
        const { recipeId } = req.params;
        const userId = req.user._id;

        // Validate rating
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be a whole number between 1 and 5.'
            });
        }

        // Check recipe exists
        const recipe = await Recipe.findById(recipeId);

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        // Create or update user's rating
        await Rating.findOneAndUpdate(
            {
                recipe: recipeId,
                user: userId
            },
            {
                rating
            },
            {
                upsert: true,
                new: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        // Calculate average rating
        const result = await Rating.aggregate([
            {
                $match: {
                    recipe: recipe._id
                }
            },
            {
                $group: {
                    _id: '$recipe',
                    averageRating: { $avg: '$rating' },
                    ratingsCount: { $sum: 1 }
                }
            }
        ]);

        const averageRating = Number(
            result[0].averageRating.toFixed(1)
        );

        const ratingsCount = result[0].ratingsCount;

        // Update recipe with calculated values
        recipe.averageRating = averageRating;
        recipe.ratingsCount = ratingsCount;

        await recipe.save();

        res.status(200).json({
            success: true,
            message: 'Rating submitted successfully!',
            averageRating,
            ratingsCount,
            userRating: rating
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET RATINGS FOR A RECIPE
const getRecipeRatings = async (req, res) => {
    try {
        const { recipeId } = req.params;

        const recipe = await Recipe.findById(recipeId);

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        const ratings = await Rating.find({
            recipe: recipeId
        }).populate('user', 'name username profilePicture');

        const userRating = req.user
            ? ratings.find(
                (item) => item.user._id.toString() === req.user._id.toString()
            )?.rating || 0
            : 0;

        res.status(200).json({
            success: true,
            averageRating: recipe.averageRating,
            ratingsCount: recipe.ratingsCount,
            userRating,
            ratings
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    addOrUpdateRating,
    getRecipeRatings
};