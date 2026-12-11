import { useEffect, useState } from 'react';

import {
    BrowserRouter,
    Routes,
    Route,
    Link
} from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/register';
import CreateRecipe from './pages/CreateRecipe';
import EditRecipe from './pages/EditRecipe';
import SavedRecipes from './pages/SavedRecipes';
import RecipeDetails from './pages/RecipeDetails';
import Feed from './pages/feed';
import Profile from './pages/Profile';

import './App.css';


const PASTA_IMAGE =
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200&q=90';


const categories = [
    'All',
    'Breakfast',
    'Italian',
    'Healthy',
    'Dessert'
];


// GET LOGGED-IN USER ID

function getCurrentUserId() {

    try {

        const user = JSON.parse(
            localStorage.getItem('user') || 'null'
        );

        return (
            user?._id ||
            user?.id ||
            user?.user?._id ||
            ''
        );

    } catch (error) {

        console.error('Unable to read user data:', error);

        return '';

    }

}


// HOMEPAGE

function HomePage() {

    const [activeCategory, setActiveCategory] = useState('All');
    const [search, setSearch] = useState('');
    const [savedRecipes, setSavedRecipes] = useState([]);
    const [publishedRecipes, setPublishedRecipes] = useState([]);
    const [loadingRecipes, setLoadingRecipes] = useState(true);

    const currentUserId = getCurrentUserId();


    // FETCH RECIPES FROM MONGODB

    useEffect(() => {

        const fetchRecipes = async () => {

            try {

                const response = await fetch(
                    'https://recipebox-backend-mhu5.onrender.com/api/recipes'
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error('Unable to load recipes.');
                }

                setPublishedRecipes(
                    Array.isArray(data)
                        ? data
                        : data.recipes || []
                );

            } catch (error) {

                console.error('Recipe loading error:', error);

            } finally {

                setLoadingRecipes(false);

            }

        };

        fetchRecipes();

    }, []);


    // FORMAT DATABASE RECIPES

    const databaseRecipes = publishedRecipes.map((recipe) => ({

        ...recipe,

        displayId: recipe._id,

        name: recipe.title,

        image: recipe.image || PASTA_IMAGE,

        category: recipe.category || 'Other',

        time: `${recipe.cookingTime || 0} min`,

        difficulty: recipe.difficulty || 'Easy',

        author:
            recipe.author?.name ||
            recipe.author?.username ||
            'Community Cook'

    }));


    const allRecipes = databaseRecipes;


    // SEARCH AND CATEGORY FILTER

    const filteredRecipes = allRecipes.filter((recipe) => {

        const matchesCategory =
            activeCategory === 'All' ||
            recipe.category === activeCategory;

        const matchesSearch =
            recipe.name?.toLowerCase().includes(search.toLowerCase()) ||
            recipe.category?.toLowerCase().includes(search.toLowerCase());

        return matchesCategory && matchesSearch;

    });


    // SAVE AND UNSAVE RECIPE CARDS

    const toggleSave = (id) => {

        setSavedRecipes((previous) =>

            previous.includes(id)

                ? previous.filter((item) => item !== id)

                : [...previous, id]

        );

    };


    return (

        <div className="app">

            {/* NAVIGATION */}

            <nav className="navbar">

                <Link to="/" className="logo">
                    recipe<span>box.</span>
                </Link>


                <div className="nav-links">

                    <Link to="/" className="active">
                        Home
                    </Link>

                    <Link to="/feed">
                        Following Feed
                    </Link>

                    <a href="#explore">
                        Explore
                    </a>

                    <a href="#categories">
                        Categories
                    </a>

                    <a href="#community">
                        Community
                    </a>

                </div>


                <div className="nav-actions">

                    <Link
                        to="/saved-recipes"
                        className="login-btn"
                    >
                        ♡ Saved Recipes
                    </Link>


                    <Link
                        to="/create-recipe"
                        className="signup-btn"
                    >
                        + Create Recipe
                    </Link>


                    {/* MY PROFILE */}

                    {currentUserId ? (

                        <Link
                            to={`/profile/${currentUserId}`}
                            className="login-btn"
                        >
                            👤 My Profile
                        </Link>

                    ) : (

                        <Link
                            to="/login"
                            className="login-btn"
                        >
                            Log in
                        </Link>

                    )}


                    {!currentUserId && (

                        <Link
                            to="/register"
                            className="signup-btn"
                        >
                            Join the table ↗
                        </Link>

                    )}

                </div>

            </nav>


            {/* HERO SECTION */}

            <section className="hero" id="home">

                <div className="hero-content">

                    <div className="eyebrow">
                        <span></span>
                        A LITTLE TASTE OF INSPIRATION
                    </div>


                    <h1>
                        Good food.
                        <br />
                        <span>Better stories.</span>
                    </h1>


                    <p>
                        A place where recipes become memories.
                        Discover beautiful dishes, share your creations
                        and find inspiration in every bite.
                    </p>


                    <div className="hero-buttons">

                        <a href="#explore" className="primary-btn">
                            Explore recipes ↗
                        </a>

                        <a href="#community" className="secondary-btn">
                            Our community
                        </a>

                    </div>


                    <div className="hero-stats">

                        <div>
                            <h3>2.5K+</h3>
                            <p>Recipes shared</p>
                        </div>

                        <div>
                            <h3>800+</h3>
                            <p>Home cooks</p>
                        </div>

                        <div>
                            <h3>120+</h3>
                            <p>Daily creations</p>
                        </div>

                    </div>

                </div>


                {/* HERO IMAGE */}

                <div className="hero-image">

                    <img
                        src={PASTA_IMAGE}
                        alt="Beautiful Italian pasta with fresh ingredients"
                    />


                    <div className="image-note">

                        <span>✦</span>

                        <div>
                            <strong>Made with love</strong>
                            <p>Shared with everyone.</p>
                        </div>

                    </div>

                </div>

            </section>


            {/* CATEGORY SECTION */}

            <section className="category-section" id="categories">

                <div className="section-heading">

                    <div>

                        <span className="section-label">
                            WHAT ARE YOU CRAVING?
                        </span>

                        <h2>Explore by mood.</h2>

                    </div>


                    <p>
                        Something for every craving,
                        every occasion and every mood.
                    </p>

                </div>


                <div className="category-list">

                    {[
                        { name: 'Breakfast', icon: '☀️' },
                        { name: 'Italian', icon: '🍝' },
                        { name: 'Healthy', icon: '🥑' },
                        { name: 'Dessert', icon: '🍰' }

                    ].map((category) => (

                        <button
                            key={category.name}

                            className={`category-item ${
                                activeCategory === category.name
                                    ? 'selected'
                                    : ''
                            }`}

                            onClick={() => {

                                setActiveCategory(category.name);

                                document.getElementById('explore')
                                    ?.scrollIntoView({
                                        behavior: 'smooth'
                                    });

                            }}
                        >

                            <span>{category.icon}</span>

                            {category.name}

                            <span className="category-arrow">
                                ↗
                            </span>

                        </button>

                    ))}

                </div>

            </section>


            {/* RECIPE DISCOVERY */}

            <section className="recipe-section" id="explore">

                <div className="section-heading">

                    <div>

                        <span className="section-label">
                            FROM OUR KITCHEN TO YOURS
                        </span>

                        <h2>Recipes worth sharing.</h2>

                    </div>


                    <span className="recipe-count">
                        {filteredRecipes.length} delicious discoveries
                    </span>

                </div>


                {/* SEARCH BAR */}

                <div className="recipe-toolbar">

                    <div className="search-box">

                        <span>⌕</span>

                        <input
                            type="text"
                            placeholder="Search your next favourite recipe..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />

                    </div>


                    {/* CATEGORY FILTERS */}

                    <div className="filter-list">

                        {categories.map((category) => (

                            <button
                                key={category}

                                onClick={() => setActiveCategory(category)}

                                className={
                                    activeCategory === category
                                        ? 'filter-active'
                                        : ''
                                }
                            >

                                {category}

                            </button>

                        ))}

                    </div>

                </div>


                {/* LOADING MESSAGE */}

                {loadingRecipes && (

                    <p className="loading-message">
                        Loading community recipes...
                    </p>

                )}


                {/* RECIPE CARDS */}

                <div className="recipe-grid">

                    {filteredRecipes.map((recipe) => (

                        <article
                            className="recipe-card"
                            key={recipe.displayId || recipe.id}
                        >

                            <div className="card-image">

                                <img
                                    src={recipe.image || PASTA_IMAGE}
                                    alt={recipe.name}
                                    loading="lazy"
                                />


                                <button
                                    className={`save-btn ${
                                        savedRecipes.includes(
                                            recipe.displayId || recipe.id
                                        )
                                            ? 'saved'
                                            : ''
                                    }`}

                                    onClick={() => toggleSave(
                                        recipe.displayId || recipe.id
                                    )}

                                    aria-label="Save recipe"
                                >

                                    {savedRecipes.includes(
                                        recipe.displayId || recipe.id
                                    )
                                        ? '♥'
                                        : '♡'
                                    }

                                </button>


                                <span className="card-category">
                                    {recipe.category}
                                </span>

                            </div>


                            <div className="card-content">

                                <div className="card-meta">

                                    <span>◷ {recipe.time}</span>

                                    <span>· {recipe.difficulty}</span>

                                </div>


                                <h3>{recipe.name}</h3>

                                <p>{recipe.description}</p>


                                <div className="card-footer">

                                    <span>By {recipe.author}</span>


                                    {recipe._id ? (

                                        <Link
                                            to={`/recipe/${recipe._id}`}
                                            aria-label="View recipe"
                                        >
                                            ↗
                                        </Link>

                                    ) : (

                                        <button aria-label="View recipe">
                                            ↗
                                        </button>

                                    )}

                                </div>

                            </div>

                        </article>

                    ))}

                </div>


                {/* EMPTY SEARCH RESULT */}

                {filteredRecipes.length === 0 && !loadingRecipes && (

                    <div className="empty-state">

                        <span>🍽️</span>

                        <h3>No recipes found</h3>

                        <p>
                            Try searching for something else!
                        </p>

                    </div>

                )}

            </section>


            {/* COMMUNITY SECTION */}

            <section className="community-section" id="community">

                <div>

                    <span className="section-label">
                        A TABLE FOR EVERYONE
                    </span>


                    <h2>
                        Your kitchen has
                        <br />
                        a story. <span>Share it.</span>
                    </h2>


                    <p>
                        Join a community of food lovers.
                        Share your favourite creations and
                        inspire someone else's next meal.
                    </p>


                    <Link
                        to="/register"
                        className="community-btn"
                    >
                        Become a creator ↗
                    </Link>

                </div>


                <div className="community-decoration">

                    <span>♡</span>

                    <p>Cook. Create. Connect.</p>

                </div>

            </section>


            {/* FOOTER */}

            <footer className="footer">

                <Link to="/" className="logo">
                    recipe<span>box.</span>
                </Link>


                <p>Good food deserves good company.</p>


                <span>
                    © 2026 RecipeBox. Made with ♡
                </span>

            </footer>

        </div>

    );

}


// MAIN APP AND ROUTES

function App() {

    return (

        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<HomePage />}
                />


                <Route
                    path="/login"
                    element={<Login />}
                />


                <Route
                    path="/register"
                    element={<Register />}
                />


                <Route
                    path="/create-recipe"
                    element={<CreateRecipe />}
                />


                {/* EDIT RECIPE ROUTE */}

                <Route
                    path="/edit-recipe/:id"
                    element={<EditRecipe />}
                />


                <Route
                    path="/saved-recipes"
                    element={<SavedRecipes />}
                />


                <Route
                    path="/feed"
                    element={<Feed />}
                />


                <Route
                    path="/recipe/:id"
                    element={<RecipeDetails />}
                />


                {/* USER PROFILE ROUTE */}

                <Route
                    path="/profile/:id"
                    element={<Profile />}
                />

            </Routes>

        </BrowserRouter>

    );

}


export default App;