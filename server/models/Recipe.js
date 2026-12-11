const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    image: {
        type: String,
        default: ''
    },

    ingredients: [
        {
            name: {
                type: String,
                required: true
            },

            quantity: {
                type: String,
                required: true
            },

            unit: {
                type: String,
                default: ''
            }
        }
    ],

    instructions: [
        {
            type: String,
            required: true
        }
    ],

    category: {
        type: String,
        required: true
    },

    tags: [
        {
            type: String
        }
    ],

    cookingTime: {
        type: Number,
        required: true
    },

    difficulty: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard'],
        default: 'Easy'
    },

    servings: {
        type: Number,
        default: 1
    },

    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    // RECIPE RATINGS

    averageRating: {
        type: Number,
        default: 0
    },

    ratingsCount: {
        type: Number,
        default: 0
    },

    // RECIPE LIKES

    likes: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }
    ]

}, {
    timestamps: true
});


const Recipe = mongoose.model('Recipe', recipeSchema);

module.exports = Recipe;