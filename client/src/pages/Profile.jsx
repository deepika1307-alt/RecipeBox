import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';

const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200';

function getDisplayName(user) {
    const username = user?.username;
    const name = user?.name;

    if (username && !username.includes('@')) {
        return username;
    }

    if (name && !name.includes('@')) {
        return name;
    }

    const email = user?.email || name || '';

    if (email.includes('@')) {
        const nameFromEmail = email
            .split('@')[0]
            .replace(/[._-]/g, ' ')
            .replace(/\d+$/, '')
            .trim();

        if (nameFromEmail) {
            return nameFromEmail
                .split(' ')
                .map(word =>
                    word.charAt(0).toUpperCase() + word.slice(1)
                )
                .join(' ');
        }
    }

    return 'Home Cook';
}

function Profile() {
    const { id } = useParams();

    const [user, setUser] = useState(null);
    const [recipes, setRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            setLoading(true);
            setError('');

            try {
                // FETCH USER PROFILE
                const userResponse = await fetch(
                    `https://recipebox-backend-mhu5.onrender.com/api/users/${id}`
                );

                const userData = await userResponse.json();

                if (!userResponse.ok) {
                    throw new Error(
                        userData.message || 'Unable to load profile.'
                    );
                }

                const profileUser =
                    userData.user || userData;

                setUser(profileUser);

                // FETCH ALL RECIPES
                const recipeResponse = await fetch(
                    'https://recipebox-backend-mhu5.onrender.com/api/recipes'
                );

                const recipeData = await recipeResponse.json();

                if (!recipeResponse.ok) {
                    throw new Error('Unable to load recipes.');
                }

                const allRecipes = Array.isArray(recipeData)
                    ? recipeData
                    : recipeData.recipes || [];

                // FILTER RECIPES CREATED BY THIS USER
                const userRecipes = allRecipes.filter(recipe => {
                    const authorId =
                        recipe.author?._id ||
                        recipe.author?.id ||
                        recipe.author;

                    return authorId?.toString() === id.toString();
                });

                setRecipes(userRecipes);

            } catch (err) {
                console.error('Profile loading error:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [id]);

    const displayName = getDisplayName(user);

    const profileImage =
        user?.profilePicture ||
        user?.avatar ||
        user?.image ||
        '';

    const followersCount =
        user?.followersCount ??
        user?.followers?.length ??
        0;

    const followingCount =
        user?.followingCount ??
        user?.following?.length ??
        0;

    // LOADING
    if (loading) {
        return (
            <div className="profile-message">
                <div className="profile-message-icon">🍳</div>
                <h2>Preparing your kitchen...</h2>
                <p>Just a moment while we gather your recipes.</p>
            </div>
        );
    }

    // ERROR
    if (error || !user) {
        return (
            <div className="profile-message">
                <div className="profile-message-icon">🍽️</div>
                <h2>Profile not found</h2>
                <p>{error || 'This profile could not be found.'}</p>

                <Link to="/" className="profile-home-btn">
                    Back to Home
                </Link>
            </div>
        );
    }

    return (
        <div className="profile-page">

            {/* NAVBAR */}
            <nav className="navbar profile-navbar">

                <Link to="/" className="logo">
                    recipe<span>box.</span>
                </Link>

                <div className="profile-nav-actions">

                    <Link to="/" className="profile-nav-link">
                        Home
                    </Link>

                    <Link
                        to="/feed"
                        className="profile-nav-link"
                    >
                        Following Feed
                    </Link>

                    <Link
                        to="/create-recipe"
                        className="signup-btn"
                    >
                        + Create Recipe
                    </Link>

                </div>

            </nav>


            {/* PROFILE HERO */}
            <main className="profile-main">

                <section className="profile-header">

                    <div className="profile-avatar-wrapper">

                        <div className="profile-avatar">

                            {profileImage ? (
                                <img
                                    src={profileImage}
                                    alt={displayName}
                                />
                            ) : (
                                <span>
                                    {displayName.charAt(0).toUpperCase()}
                                </span>
                            )}

                        </div>

                        <span className="profile-avatar-decoration">
                            ✦
                        </span>

                    </div>


                    <div className="profile-information">

                        <span className="section-label">
                            COMMUNITY MEMBER
                        </span>

                        <h1>{displayName}</h1>

                        <p className="profile-bio">
                            {user.bio ||
                                'Sharing delicious moments, one recipe at a time. ♡'}
                        </p>


                        {/* PROFILE STATS */}
                        <div className="profile-stats">

                            <div className="profile-stat">
                                <strong>{recipes.length}</strong>
                                <span>Recipes</span>
                            </div>

                            <div className="profile-stat">
                                <strong>{followersCount}</strong>
                                <span>Followers</span>
                            </div>

                            <div className="profile-stat">
                                <strong>{followingCount}</strong>
                                <span>Following</span>
                            </div>

                        </div>

                    </div>

                </section>


                {/* DIVIDER */}
                <div className="profile-divider"></div>


                {/* USER RECIPES */}
                <section className="profile-recipes">

                    <div className="profile-section-heading">

                        <div>
                            <span className="section-label">
                                FROM THIS KITCHEN
                            </span>

                            <h2>
                                Recipes by {displayName}
                            </h2>

                            <p className="profile-section-subtitle">
                                A little collection of delicious creations.
                            </p>
                        </div>

                        <span className="profile-recipe-count">
                            {recipes.length} recipes shared
                        </span>

                    </div>


                    {recipes.length === 0 ? (

                        <div className="profile-empty-state">

                            <span>🥣</span>

                            <h3>No recipes shared yet</h3>

                            <p>
                                This creator hasn't shared any recipes.
                                Check back later for something delicious!
                            </p>

                            <Link
                                to="/"
                                className="profile-home-btn"
                            >
                                Explore recipes
                            </Link>

                        </div>

                    ) : (

                        <div className="recipe-grid profile-recipe-grid">

                            {recipes.map(recipe => (

                                <article
                                    className="recipe-card"
                                    key={recipe._id}
                                >

                                    <Link
                                        to={`/recipe/${recipe._id}`}
                                        className="profile-card-image"
                                    >

                                        <img
                                            src={
                                                recipe.image ||
                                                FALLBACK_IMAGE
                                            }
                                            alt={recipe.title || 'Recipe'}
                                            loading="lazy"
                                        />

                                        <span className="card-category">
                                            {recipe.category || 'Recipe'}
                                        </span>

                                    </Link>


                                    <div className="card-content">

                                        <div className="card-meta">

                                            <span>
                                                ◷ {recipe.cookingTime || 0} min
                                            </span>

                                            <span>
                                                · {recipe.difficulty || 'Easy'}
                                            </span>

                                        </div>


                                        <h3>{recipe.title}</h3>

                                        <p>
                                            {recipe.description ||
                                                'A delicious creation shared with the community.'}
                                        </p>


                                        <div className="card-footer">

                                            <span>
                                                By {displayName}
                                            </span>

                                            <Link
                                                to={`/recipe/${recipe._id}`}
                                                aria-label="View recipe"
                                            >
                                                ↗
                                            </Link>

                                        </div>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                </section>

            </main>


            {/* FOOTER */}
            <footer className="footer profile-footer">

                <Link to="/" className="logo">
                    recipe<span>box.</span>
                </Link>

                <p>
                    Good food deserves good company.
                </p>

                <span>
                    © 2026 RecipeBox. Made with ♡
                </span>

            </footer>

        </div>
    );
}

export default Profile;