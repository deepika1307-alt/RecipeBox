import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

const FALLBACK_IMAGE =
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=1200&q=90';

function RecipeDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleteLoading, setDeleteLoading] = useState(false);

    const [isLiked, setIsLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);
    const [likeLoading, setLikeLoading] = useState(false);

    const [comments, setComments] = useState([]);
    const [commentText, setCommentText] = useState('');
    const [commentsLoading, setCommentsLoading] = useState(true);
    const [commentSubmitting, setCommentSubmitting] = useState(false);

    const [averageRating, setAverageRating] = useState(0);
    const [ratingsCount, setRatingsCount] = useState(0);
    const [userRating, setUserRating] = useState(0);
    const [ratingLoading, setRatingLoading] = useState(false);

    const [isSaved, setIsSaved] = useState(false);
    const [saveLoading, setSaveLoading] = useState(false);

    const [creator, setCreator] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [followersCount, setFollowersCount] = useState(0);
    const [followLoading, setFollowLoading] = useState(false);

    const token = localStorage.getItem('token');

    const loggedInUser = JSON.parse(
        localStorage.getItem('user') || '{}'
    );

    const currentUserId = loggedInUser._id || loggedInUser.id;

    const recipeAuthorId =
        recipe?.author?._id || recipe?.author?.id || recipe?.author;

    const isRecipeOwner =
        currentUserId &&
        recipeAuthorId?.toString() === currentUserId.toString();

    // DELETE RECIPE
    const handleDeleteRecipe = async () => {
        if (!token) {
            alert('Please log in to delete this recipe.');
            return;
        }

        const confirmDelete = window.confirm(
            'Are you sure you want to delete this recipe? This action cannot be undone.'
        );

        if (!confirmDelete || deleteLoading) return;

        setDeleteLoading(true);

        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/recipes/${id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to delete recipe.');
            }

            alert(data.message || 'Recipe deleted successfully.');
            navigate('/');

        } catch (error) {
            alert(error.message);
        } finally {
            setDeleteLoading(false);
        }
    };

    // GET CREATOR PROFILE
    const fetchCreatorProfile = async (creatorId, authorFallback = null) => {
        if (!creatorId) {
            setCreator(authorFallback);
            return;
        }

        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/users/${creatorId}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load creator profile.');
            }

            const creatorData = data.user;

            setCreator(creatorData);
            setFollowersCount(creatorData.followersCount || 0);

            const followers = creatorData.followers || [];

            setIsFollowing(
                followers.some((follower) => {
                    const followerId =
                        typeof follower === 'object' ? follower._id : follower;

                    return followerId?.toString() === currentUserId?.toString();
                })
            );

        } catch (error) {
            console.error('Creator profile loading error:', error);
            setCreator(authorFallback);
            setFollowersCount(authorFallback?.followers?.length || 0);
        }
    };

    // GET RECIPE
    const fetchRecipe = async () => {
        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/recipes/${id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Recipe not found.');
            }

            const recipeData = data.recipe || data;

            setRecipe(recipeData);

            const creatorId =
                recipeData.author?._id ||
                recipeData.author?.id ||
                recipeData.author;

            await fetchCreatorProfile(creatorId, recipeData.author);

            const likes = recipeData.likes || [];

            setLikesCount(likes.length);

            setIsLiked(
                likes.some((user) => {
                    const likedUserId =
                        typeof user === 'object' ? user._id : user;

                    return likedUserId?.toString() === currentUserId?.toString();
                })
            );

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    // GET COMMENTS
    const fetchComments = async () => {
        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/comments/${id}`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load comments.');
            }

            setComments(data.comments || []);

        } catch (error) {
            console.error('Comment loading error:', error);
        } finally {
            setCommentsLoading(false);
        }
    };

    // GET RATINGS
    const fetchRatings = async () => {
        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/ratings/${id}`,
                {
                    headers: token
                        ? {
                            Authorization: `Bearer ${token}`
                        }
                        : {}
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to load ratings.');
            }

            setAverageRating(data.averageRating || 0);
            setRatingsCount(data.ratingsCount || 0);
            setUserRating(data.userRating || 0);

        } catch (error) {
            console.error('Rating loading error:', error);
        }
    };

    // GET SAVED RECIPES
    const fetchSavedStatus = async () => {
        if (!token) {
            setIsSaved(false);
            return;
        }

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

            const saved = (data.recipes || []).some(
                (savedRecipe) => savedRecipe._id?.toString() === id
            );

            setIsSaved(saved);

        } catch (error) {
            console.error('Saved recipe loading error:', error);
        }
    };

    // LOAD PAGE DATA
    useEffect(() => {
        fetchRecipe();
        fetchComments();
        fetchRatings();
        fetchSavedStatus();
    }, [id]);

    // FOLLOW / UNFOLLOW CREATOR
    const handleFollow = async () => {
        if (!token) {
            alert('Please log in to follow this creator.');
            return;
        }

        const creatorId =
            creator?._id || creator?.id || recipe?.author?._id;

        if (!creatorId || followLoading) return;

        if (creatorId.toString() === currentUserId?.toString()) {
            return;
        }

        setFollowLoading(true);

        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/users/follow/${creatorId}`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to update follow status.');
            }

            setIsFollowing(data.isFollowing);
            setFollowersCount(data.followersCount);

        } catch (error) {
            alert(error.message);
        } finally {
            setFollowLoading(false);
        }
    };

    // LIKE / UNLIKE RECIPE
    const handleLike = async () => {
        if (!token) {
            alert('Please log in to like this recipe.');
            return;
        }

        if (likeLoading) return;

        setLikeLoading(true);

        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/recipes/${id}/like`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to like recipe.');
            }

            setIsLiked(data.isLiked);
            setLikesCount(data.likesCount);

        } catch (error) {
            alert(error.message);
        } finally {
            setLikeLoading(false);
        }
    };

    // SAVE / UNSAVE RECIPE
    const handleSaveRecipe = async () => {
        if (!token) {
            alert('Please log in to save this recipe.');
            return;
        }

        if (saveLoading) return;

        setSaveLoading(true);

        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/users/saved/${id}`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to save recipe.');
            }

            setIsSaved(data.isSaved);
            alert(data.message);

        } catch (error) {
            alert(error.message);
        } finally {
            setSaveLoading(false);
        }
    };

    // SUBMIT OR UPDATE RATING
    const handleRating = async (rating) => {
        if (!token) {
            alert('Please log in to rate this recipe.');
            return;
        }

        if (ratingLoading) return;

        setRatingLoading(true);

        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/ratings/${id}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({ rating })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to submit rating.');
            }

            setUserRating(data.userRating);
            setAverageRating(data.averageRating);
            setRatingsCount(data.ratingsCount);

        } catch (error) {
            alert(error.message);
        } finally {
            setRatingLoading(false);
        }
    };

    // ADD COMMENT
    const handleAddComment = async (e) => {
        e.preventDefault();

        if (!token) {
            alert('Please log in to comment.');
            return;
        }

        if (!commentText.trim()) {
            alert('Please write something before posting.');
            return;
        }

        setCommentSubmitting(true);

        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/comments/${id}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        text: commentText
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to post comment.');
            }

            setComments((previous) => [
                data.comment,
                ...previous
            ]);

            setCommentText('');

        } catch (error) {
            alert(error.message);
        } finally {
            setCommentSubmitting(false);
        }
    };

    // DELETE COMMENT
    const handleDeleteComment = async (commentId) => {
        const confirmDelete = window.confirm(
            'Are you sure you want to delete this comment?'
        );

        if (!confirmDelete) return;

        try {
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/comments/${commentId}`,
                {
                    method: 'DELETE',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Unable to delete comment.');
            }

            setComments((previous) =>
                previous.filter((comment) => comment._id !== commentId)
            );

        } catch (error) {
            alert(error.message);
        }
    };

    // FORMAT COMMENT DATE
    const formatDate = (date) => {
        return new Date(date).toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="recipe-loading">
                <h2>Preparing something delicious...</h2>
            </div>
        );
    }

    if (error || !recipe) {
        return (
            <div className="recipe-error">
                <h2>Recipe not found</h2>
                <p>{error}</p>
                <Link to="/">← Back to Home</Link>
            </div>
        );
    }

    return (
        <div className="recipe-details-page">

            <nav className="navbar">
                <Link to="/" className="logo">
                    recipe<span>box.</span>
                </Link>

                <div className="nav-actions">
                    <Link to="/" className="login-btn">
                        Home
                    </Link>

                    <Link to="/create-recipe" className="signup-btn">
                        + Create Recipe
                    </Link>
                </div>
            </nav>

            <section className="recipe-detail-hero">

                <div className="recipe-detail-image">
                    <img
                        src={recipe.image || FALLBACK_IMAGE}
                        alt={recipe.title}
                        onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                    />
                </div>

                <div className="recipe-detail-content">

                    <span className="section-label">
                        {recipe.category}
                    </span>

                    <h1>{recipe.title}</h1>

                    <p className="recipe-description">
                        {recipe.description}
                    </p>

                    <div className="recipe-author">
                        <span>Created by</span>

                        <strong>
                            {creator?.name ||
                                creator?.username ||
                                recipe.author?.name ||
                                recipe.author?.username ||
                                'Home Cook'}
                        </strong>

                        {creator?.profilePicture && (
                            <img
                                src={creator.profilePicture}
                                alt="Creator profile"
                                className="creator-avatar"
                            />
                        )}

                        <span className="creator-followers-count">
                            {followersCount} {followersCount === 1 ? 'follower' : 'followers'}
                        </span>

                        {creator?._id &&
                            creator._id.toString() !== currentUserId?.toString() && (
                                <button
                                    type="button"
                                    className={`creator-follow-btn ${isFollowing ? 'following' : ''}`}
                                    onClick={handleFollow}
                                    disabled={followLoading}
                                >
                                    {followLoading
                                        ? 'Please wait...'
                                        : isFollowing
                                            ? 'Following'
                                            : '+ Follow'}
                                </button>
                            )}
                    </div>

                    <div className="recipe-info">

                        <div>
                            <span>◷</span>
                            <strong>{recipe.cookingTime} min</strong>
                            <small>Cooking time</small>
                        </div>

                        <div>
                            <span>✦</span>
                            <strong>{recipe.difficulty}</strong>
                            <small>Difficulty</small>
                        </div>

                        <div>
                            <span>♧</span>
                            <strong>{recipe.servings}</strong>
                            <small>Servings</small>
                        </div>

                    </div>

                    {/* UPDATED RECIPE OWNER ACTIONS */}

                    {isRecipeOwner && (
                        <div className="recipe-owner-actions">

                            <Link
                                to={`/edit-recipe/${id}`}
                                className="edit-recipe-btn"
                            >
                                ✏️ Edit Recipe
                            </Link>

                            <button
                                type="button"
                                className="delete-recipe-btn"
                                onClick={handleDeleteRecipe}
                                disabled={deleteLoading}
                            >
                                {deleteLoading ? 'Deleting...' : 'Delete Recipe'}
                            </button>

                        </div>
                    )}

                    <div className="recipe-social-actions">

                        <button
                            className={`recipe-like-btn ${isLiked ? 'liked' : ''}`}
                            onClick={handleLike}
                            disabled={likeLoading}
                        >
                            {isLiked ? '♥' : '♡'}
                            <span>{isLiked ? 'Liked' : 'Like'}</span>
                            <span>{likesCount}</span>
                        </button>

                        <button
                            className="recipe-comment-btn"
                            onClick={() => {
                                document
                                    .getElementById('comments-section')
                                    ?.scrollIntoView({
                                        behavior: 'smooth'
                                    });
                            }}
                        >
                            💬
                            <span>Comment</span>
                            <span>{comments.length}</span>
                        </button>

                        <button
                            className={`recipe-save-btn ${isSaved ? 'saved' : ''}`}
                            onClick={handleSaveRecipe}
                            disabled={saveLoading}
                        >
                            {saveLoading
                                ? 'Saving...'
                                : isSaved
                                    ? '🔖 Saved'
                                    : '♧ Save Recipe'}
                        </button>

                    </div>

                    <div className="recipe-rating-section">

                        <h3>Rate this recipe</h3>

                        <div className="rating-stars">

                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={star <= userRating ? 'active' : ''}
                                    onClick={() => handleRating(star)}
                                    disabled={ratingLoading}
                                    aria-label={`Rate ${star} out of 5 stars`}
                                >
                                    ★
                                </button>
                            ))}

                        </div>

                        <p>
                            {userRating
                                ? `Your rating: ${userRating}/5`
                                : 'Share your rating with the community.'}
                        </p>

                        <div className="rating-summary">
                            <strong>
                                ★ {Number(averageRating).toFixed(1)}
                            </strong>

                            <span>
                                ({ratingsCount} ratings)
                            </span>
                        </div>

                        {ratingLoading && (
                            <small>Saving your rating...</small>
                        )}

                    </div>

                </div>

            </section>

            <section className="recipe-main-content">

                <div className="ingredients-section">

                    <span className="section-label">
                        WHAT YOU NEED
                    </span>

                    <h2>Ingredients</h2>

                    <div className="ingredient-list">

                        {recipe.ingredients?.map((ingredient, index) => (
                            <div
                                className="ingredient-item"
                                key={index}
                            >
                                <span className="ingredient-dot">
                                    ✦
                                </span>

                                <span>
                                    {ingredient.name}
                                </span>

                                <strong>
                                    {ingredient.quantity} {ingredient.unit}
                                </strong>
                            </div>
                        ))}

                    </div>

                </div>

                <div className="instructions-section">

                    <span className="section-label">
                        LET'S GET COOKING
                    </span>

                    <h2>Instructions</h2>

                    <div className="instruction-list">

                        {recipe.instructions?.map((step, index) => (
                            <div
                                className="instruction-item"
                                key={index}
                            >
                                <span className="instruction-number">
                                    {String(index + 1).padStart(2, '0')}
                                </span>

                                <p>{step}</p>
                            </div>
                        ))}

                    </div>

                </div>

            </section>

            {recipe.tags?.length > 0 && (
                <section className="recipe-tags-section">

                    <h3>Made for your mood</h3>

                    <div className="recipe-tags">

                        {recipe.tags.map((tag, index) => (
                            <span key={index}>
                                #{tag}
                            </span>
                        ))}

                    </div>

                </section>
            )}

            <section
                className="comments-section"
                id="comments-section"
            >

                <div className="comments-heading">

                    <div>
                        <span className="section-label">
                            THE COMMUNITY TABLE
                        </span>

                        <h2>
                            Join the conversation.
                        </h2>
                    </div>

                    <span className="comment-count">
                        {comments.length} comments
                    </span>

                </div>

                <form
                    className="comment-form"
                    onSubmit={handleAddComment}
                >

                    <textarea
                        placeholder={
                            token
                                ? 'Share your thoughts about this recipe...'
                                : 'Log in to share your thoughts...'
                        }
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        disabled={!token || commentSubmitting}
                        maxLength={1000}
                        rows={4}
                    />

                    <div className="comment-form-footer">

                        <span>
                            {commentText.length}/1000
                        </span>

                        <button
                            type="submit"
                            disabled={!token || commentSubmitting}
                        >
                            {commentSubmitting
                                ? 'Posting...'
                                : 'Post Comment ↗'}
                        </button>

                    </div>

                </form>

                <div className="comments-list">

                    {commentsLoading ? (

                        <p>Loading comments...</p>

                    ) : comments.length === 0 ? (

                        <div className="no-comments">
                            <span>💬</span>
                            <h3>No comments yet</h3>
                            <p>
                                Be the first to share your thoughts!
                            </p>
                        </div>

                    ) : (

                        comments.map((comment) => {

                            const commentUserId =
                                comment.user?._id || comment.user;

                            const isOwnComment =
                                currentUserId &&
                                commentUserId?.toString() ===
                                currentUserId.toString();

                            return (
                                <article
                                    className="comment-card"
                                    key={comment._id}
                                >

                                    <div className="comment-user">

                                        {comment.user?.profilePicture ? (

                                            <img
                                                src={comment.user.profilePicture}
                                                alt="Profile"
                                                className="comment-avatar"
                                            />

                                        ) : (

                                            <div className="comment-avatar-placeholder">
                                                {(
                                                    comment.user?.username ||
                                                    comment.user?.name ||
                                                    'U'
                                                ).charAt(0).toUpperCase()}
                                            </div>

                                        )}

                                        <div className="comment-user-info">

                                            <strong>
                                                {comment.user?.username ||
                                                    comment.user?.name ||
                                                    'User'}
                                            </strong>

                                            <small>
                                                {formatDate(comment.createdAt)}
                                            </small>

                                        </div>

                                        {isOwnComment && (
                                            <button
                                                className="delete-comment-btn"
                                                onClick={() =>
                                                    handleDeleteComment(comment._id)
                                                }
                                            >
                                                Delete
                                            </button>
                                        )}

                                    </div>

                                    <p className="comment-text">
                                        {comment.text}
                                    </p>

                                </article>
                            );
                        })
                    )}

                </div>

            </section>

            <footer className="footer">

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

export default RecipeDetails;