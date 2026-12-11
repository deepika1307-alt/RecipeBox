const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const recipeRoutes = require('./routes/recipeRoutes');
const commentRoutes = require('./routes/commentRoutes');
const ratingRoutes = require('./routes/ratingRoutes');
const userRoutes = require('./routes/userRoutes');

const app = express();

app.use(cors());
app.use(express.json());


// API ROUTES

app.use('/api/auth', authRoutes);

app.use('/api/recipes', recipeRoutes);

app.use('/api/comments', commentRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/users', userRoutes);


// HOME ROUTE

app.get('/', (req, res) => {

    res.json({
        success: true,
        message: 'Welcome to RecipeBox API!'
    });

});


// START SERVER

const PORT = process.env.PORT || 5000;

const startServer = async () => {

    await connectDB();

    app.listen(PORT, () => {
        console.log(`RecipeBox server running on port ${PORT}`);
    });

};

startServer();