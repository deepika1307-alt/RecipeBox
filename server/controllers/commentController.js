const Comment = require('../models/Comment');
const Recipe = require('../models/Recipe');


// GET COMMENTS FOR A RECIPE

const getComments = async (req, res) => {

    try {

        const { recipeId } = req.params;

        const recipe = await Recipe.findById(recipeId);

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        const comments = await Comment.find({
            recipe: recipeId
        })
            .populate('user', 'name username profilePicture')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: comments.length,
            comments
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ADD A COMMENT

const addComment = async (req, res) => {

    try {

        const { recipeId } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Comment cannot be empty.'
            });
        }

        const recipe = await Recipe.findById(recipeId);

        if (!recipe) {
            return res.status(404).json({
                success: false,
                message: 'Recipe not found.'
            });
        }

        const comment = await Comment.create({

            recipe: recipeId,

            user: req.user._id,

            text: text.trim()

        });

        const populatedComment = await Comment.findById(comment._id)
            .populate('user', 'name username profilePicture');

        res.status(201).json({

            success: true,

            message: 'Comment added successfully!',

            comment: populatedComment

        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// DELETE YOUR OWN COMMENT

const deleteComment = async (req, res) => {

    try {

        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: 'Comment not found.'
            });
        }

        if (
            comment.user.toString() !==
            req.user._id.toString()
        ) {

            return res.status(403).json({
                success: false,
                message: 'You can only delete your own comments.'
            });

        }

        await Comment.findByIdAndDelete(comment._id);

        res.status(200).json({

            success: true,

            message: 'Comment deleted successfully!'

        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


module.exports = {
    getComments,
    addComment,
    deleteComment
};