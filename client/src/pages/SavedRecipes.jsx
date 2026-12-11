import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200&q=90';

function SavedRecipes() {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const token = localStorage.getItem('token');

    // FETCH SAVED RECIPES
    const fetchSavedRecipes = async () => {
        try {
            const response = await fetch(
                'https://recipebox-backend-mhu5.onrender.com/api/users/saved',
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load saved recipes.'
                );
            }

            setRecipes(data.recipes || []);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            setError('Please log in to view your saved recipes.');
            setLoading(false);
            return;
        }

        fetchSavedRecipes();
    }, []);

    // REMOVE SAVED RECIPE
    const handleRemoveRecipe = async (recipeId) => {
        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/users/saved/${recipeId}`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to remove recipe.'
                );
            }

            setRecipes((previous) =>
                previous.filter(
                    (recipe) => recipe._id !== recipeId
                )
            );

        } catch (err) {
            alert(err.message);
        }
    };

    // LOADING
    if (loading) {
        return (
            <div className="saved-loading">
                <h2>Gathering your favourite recipes...</h2>
            </div>
        );
    }

    return (
        <div className="saved-recipes-page">

            {/* NAVIGATION */}
            <nav className="navbar">

                <Link to="/" className="logo">
                    recipe<span>box.</span>
                </Link>

                <div className="nav-actions">

                    <Link to="/" className="login-btn">
                        Home
                    </Link>

                    <Link
                        to="/create-recipe"
                        className="signup-btn"
                    >
                        + Create Recipe
                    </Link>

                </div>

            </nav>

            {/* PAGE HEADER */}
            <section className="saved-header">

                <span className="section-label">
                    YOUR PERSONAL COLLECTION
                </span>

                <h1>
                    My <span>Saved Recipes.</span>
                </h1>

                <p>
                    All the delicious ideas you've bookmarked,
                    together in one place.
                </p>

                <div className="saved-count">
                    {recipes.length} saved recipes
                </div>

            </section>

            {/* ERROR */}
            {error && (
                <div className="saved-message">
                    <h3>Something went wrong</h3>
                    <p>{error}</p>

                    {!token && (
                        <Link to="/login">
                            Log in →
                        </Link>
                    )}
                </div>
            )}

            {/* EMPTY STATE */}
            {!error && recipes.length === 0 && (
                <div className="saved-empty">

                    <span>♡</span>

                    <h2>Your collection is waiting!</h2>

                    <p>
                        You haven't saved any recipes yet.
                        Explore RecipeBox and bookmark the dishes
                        you love.
                    </p>

                    <Link to="/" className="signup-btn">
                        Explore Recipes →
                    </Link>

                </div>
            )}

            {/* SAVED RECIPE CARDS */}
            {!error && recipes.length > 0 && (
                <section className="saved-recipe-grid">

                    {recipes.map((recipe) => (
                        <article
                            className="saved-recipe-card"
                            key={recipe._id}
                        >

                            <div className="saved-card-image">

                                <img
                                    src={recipe.image || FALLBACK_IMAGE}
                                    alt={recipe.title}
                                    onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = FALLBACK_IMAGE;
                                    }}
                                />

                                <button
                                    className="remove-saved-btn"
                                    onClick={() =>
                                        handleRemoveRecipe(recipe._id)
                                    }
                                    aria-label="Remove saved recipe"
                                    title="Remove from saved recipes"
                                >
                                    ♥
                                </button>

                            </div>

                            <div className="saved-card-content">

                                <span className="section-label">
                                    {recipe.category}
                                </span>

                                <h3>{recipe.title}</h3>

                                <p>
                                    {recipe.description}
                                </p>

                                <div className="saved-card-footer">

                                    <span>
                                        ◷ {recipe.cookingTime} min
                                    </span>

                                    <Link
                                        to={`/recipe/${recipe._id}`}
                                    >
                                        View Recipe ↗
                                    </Link>

                                </div>

                            </div>

                        </article>
                    ))}

                </section>
            )}

        </div>
    );
}

export default SavedRecipes;