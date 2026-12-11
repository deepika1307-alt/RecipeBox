import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const Feed = () => {
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchFeed = async () => {
            try {
                const token = localStorage.getItem('token');

                const response = await fetch(
                    'https://recipebox-backend-mhu5.onrender.com/api/recipes/feed',
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Unable to load feed.');
                }

                setRecipes(data.recipes || []);

            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchFeed();
    }, []);

    if (loading) {
        return <h2>Loading your feed...</h2>;
    }

    if (error) {
        return <h2>{error}</h2>;
    }

    return (
        <div className="feed-page">
            <h1>Your Following Feed</h1>
            <p>Fresh recipes from creators you follow.</p>

            {recipes.length === 0 ? (
                <div>
                    <h2>Your feed is waiting!</h2>
                    <p>
                        Follow some creators to see their latest recipes here.
                    </p>
                    <Link to="/">Explore Recipes</Link>
                </div>
            ) : (
                <div className="recipe-grid">
                    {recipes.map((recipe) => (
                        <Link
                            to={`/recipe/${recipe._id}`}
                            className="recipe-card"
                            key={recipe._id}
                        >
                            <img
                                src={recipe.image || ''}
                                alt={recipe.title}
                            />

                            <h3>{recipe.title}</h3>

                            <p>{recipe.description}</p>

                            <p>
                                By {recipe.author?.name || 'Unknown Creator'}
                            </p>

                            <p>{recipe.category}</p>
                            <p>{recipe.cookingTime} minutes</p>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Feed;