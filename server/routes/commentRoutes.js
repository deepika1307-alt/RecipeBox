const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');

const {
    getComments,
    addComment,
    deleteComment
} = require('../controllers/commentController');


// GET ALL COMMENTS FOR A RECIPE
router.get('/:recipeId', getComments);


// ADD A COMMENT
router.post('/:recipeId', protect, addComment);


// DELETE YOUR OWN COMMENT
router.delete('/:commentId', protect, deleteComment);


module.exports = router;