const User = require('../models/User');
const Recipe = require('../models/Recipe');

// SAVE OR UNSAVE A RECIPE
const toggleSavedRecipe = async (req, res) => {
    try {
        const { recipeId } = req.params;
        const userId = req.user._id;

        const recipe = await Recipe.findById(recipeId);

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        const alreadySaved = user.savedRecipes.some(
            (id) => id.toString() === recipeId
        );

        if (alreadySaved) {
            user.savedRecipes.pull(recipeId);
        } else {
            user.savedRecipes.addToSet(recipeId);
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: alreadySaved
                ? 'Recipe removed from saved recipes.'
                : 'Recipe saved successfully!',
            isSaved: !alreadySaved
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET ALL SAVED RECIPES
const getSavedRecipes = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate('savedRecipes');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.status(200).json({
            success: true,
            count: user.savedRecipes.length,
            recipes: user.savedRecipes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// FOLLOW OR UNFOLLOW A USER
const toggleFollowUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const currentUserId = req.user._id;

        // Prevent following yourself
        if (currentUserId.toString() === userId) {
            return res.status(400).json({
                success: false,
                message: 'You cannot follow yourself.'
            });
        }

        // Check whether target user exists
        const targetUser = await User.findById(userId);

        if (!targetUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        // Find currently logged-in user
        const currentUser = await User.findById(currentUserId);

        if (!currentUser) {
            return res.status(404).json({
                success: false,
                message: 'Your account was not found.'
            });
        }

        // Check existing follow status
        const alreadyFollowing = currentUser.following.some(
            (id) => id.toString() === userId
        );

        if (alreadyFollowing) {

            // UNFOLLOW
            currentUser.following.pull(userId);
            targetUser.followers.pull(currentUserId);

        } else {

            // FOLLOW
            currentUser.following.addToSet(userId);
            targetUser.followers.addToSet(currentUserId);

        }

        // Save both users
        await Promise.all([
            currentUser.save(),
            targetUser.save()
        ]);

        res.status(200).json({
            success: true,
            message: alreadyFollowing
                ? 'You unfollowed this user.'
                : 'You are now following this user!',
            isFollowing: !alreadyFollowing,
            followersCount: targetUser.followers.length,
            followingCount: currentUser.following.length
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// GET USER PROFILE
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId)
            .select('name username profilePicture bio followers following');

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found.'
            });
        }

        res.status(200).json({
            success: true,
            user: {
                ...user.toObject(),
                followersCount: user.followers.length,
                followingCount: user.following.length
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


module.exports = {
    toggleSavedRecipe,
    getSavedRecipes,
    toggleFollowUser,
    getUserProfile
};