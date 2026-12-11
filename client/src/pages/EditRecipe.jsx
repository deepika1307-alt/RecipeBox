import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';

function EditRecipe() {
    const { id } = useParams();
    const navigate = useNavigate();

    const token = localStorage.getItem('token');

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        cookingTime: '',
        difficulty: 'Easy',
        servings: 1,
        ingredients: [
            { name: '', quantity: '', unit: '' }
        ],
        instructions: [''],
        tags: []
    });

    const [image, setImage] = useState(null);
    const [existingImage, setExistingImage] = useState('');
    const [preview, setPreview] = useState('');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // FETCH EXISTING RECIPE
    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const response = await fetch(
                    `https://recipebox-backend-mhu5.onrender.com/api/recipes/${id}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to load recipe.');
                }

                const recipe = data.recipe || data;

                setFormData({
                    title: recipe.title || '',
                    description: recipe.description || '',
                    category: recipe.category || '',
                    cookingTime: recipe.cookingTime || '',
                    difficulty: recipe.difficulty || 'Easy',
                    servings: recipe.servings || 1,

                    ingredients:
                        recipe.ingredients?.length > 0
                            ? recipe.ingredients.map((item) =>
                                typeof item === 'string'
                                    ? {
                                        name: item,
                                        quantity: '',
                                        unit: ''
                                    }
                                    : {
                                        name: item.name || '',
                                        quantity: item.quantity || '',
                                        unit: item.unit || ''
                                    }
                            )
                            : [{ name: '', quantity: '', unit: '' }],

                    instructions:
                        recipe.instructions?.length > 0
                            ? recipe.instructions
                            : [''],

                    tags: recipe.tags || []
                });

                setExistingImage(recipe.image || '');
                setPreview(recipe.image || '');

            } catch (err) {
                console.error('Fetch Recipe Error:', err);
                setError(err.message || 'Unable to load recipe.');
            } finally {
                setLoading(false);
            }
        };

        fetchRecipe();
    }, [id]);

    // HANDLE INPUT CHANGES
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // HANDLE IMAGE SELECTION
    const handleImageChange = (e) => {
        const selectedImage = e.target.files[0];

        if (!selectedImage) return;

        if (!selectedImage.type.startsWith('image/')) {
            setError('Please select a valid image.');
            return;
        }

        if (selectedImage.size > 5 * 1024 * 1024) {
            setError('Image must be smaller than 5 MB.');
            return;
        }

        setError('');
        setImage(selectedImage);
        setPreview(URL.createObjectURL(selectedImage));
    };

    // HANDLE INGREDIENT CHANGES
    const handleIngredientChange = (index, field, value) => {
        const updatedIngredients = [...formData.ingredients];

        updatedIngredients[index] = {
            ...updatedIngredients[index],
            [field]: value
        };

        setFormData((previous) => ({
            ...previous,
            ingredients: updatedIngredients
        }));
    };

    // ADD INGREDIENT
    const addIngredient = () => {
        setFormData((previous) => ({
            ...previous,
            ingredients: [
                ...previous.ingredients,
                { name: '', quantity: '', unit: '' }
            ]
        }));
    };

    // REMOVE INGREDIENT
    const removeIngredient = (index) => {
        if (formData.ingredients.length === 1) return;

        setFormData((previous) => ({
            ...previous,
            ingredients: previous.ingredients.filter(
                (_, i) => i !== index
            )
        }));
    };

    // HANDLE INSTRUCTION CHANGES
    const handleInstructionChange = (index, value) => {
        const updatedInstructions = [...formData.instructions];

        updatedInstructions[index] = value;

        setFormData((previous) => ({
            ...previous,
            instructions: updatedInstructions
        }));
    };

    // ADD INSTRUCTION
    const addInstruction = () => {
        setFormData((previous) => ({
            ...previous,
            instructions: [
                ...previous.instructions,
                ''
            ]
        }));
    };

    // REMOVE INSTRUCTION
    const removeInstruction = (index) => {
        if (formData.instructions.length === 1) return;

        setFormData((previous) => ({
            ...previous,
            instructions: previous.instructions.filter(
                (_, i) => i !== index
            )
        }));
    };

    // HANDLE TAGS
    const handleTagsChange = (e) => {
        setFormData((previous) => ({
            ...previous,
            tags: e.target.value
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean)
        }));
    };

    // UPDATE RECIPE
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError('');

        if (!token) {
            setError('Please log in before editing a recipe.');
            navigate('/login');
            return;
        }

        if (!existingImage && !image) {
            setError('Please upload a recipe image.');
            return;
        }

        if (
            formData.ingredients.some(
                (item) =>
                    !item.name.trim() ||
                    !item.quantity.trim()
            )
        ) {
            setError('Please complete all ingredient fields.');
            return;
        }

        if (
            formData.instructions.some(
                (step) => !step.trim()
            )
        ) {
            setError('Please complete all cooking instructions.');
            return;
        }

        setSaving(true);

        try {
            let imageUrl = existingImage;

            // UPLOAD NEW IMAGE ONLY IF SELECTED
            if (image) {
                const imageData = new FormData();

                imageData.append('image', image);

                const uploadResponse = await fetch(
                    'https://recipebox-backend-mhu5.onrender.com/api/recipes/upload-image',
                    {
                        method: 'POST',
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        body: imageData
                    }
                );

                const uploadResult = await uploadResponse.json();

                if (!uploadResponse.ok) {
                    throw new Error(
                        uploadResult.message || 'Image upload failed.'
                    );
                }

                imageUrl = uploadResult.imageUrl;
            }

            // PREPARE UPDATED RECIPE
            const recipeData = {
                ...formData,
                image: imageUrl,
                cookingTime: Number(formData.cookingTime),
                servings: Number(formData.servings)
            };

            // SEND UPDATE REQUEST
            const response = await fetch(
                `https://recipebox-backend-mhu5.onrender.com/api/recipes/${id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(recipeData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || 'Failed to update recipe.'
                );
            }

            alert('Recipe updated successfully!');

            navigate(`/recipe/${id}`);

        } catch (err) {
            console.error('Recipe Update Error:', err);

            setError(
                err.message || 'Something went wrong.'
            );
        } finally {
            setSaving(false);
        }
    };

    // LOADING SCREEN
    if (loading) {
        return (
            <div className="create-recipe-page">
                <p style={{ textAlign: 'center', padding: '80px' }}>
                    Loading recipe...
                </p>
            </div>
        );
    }

    if (error && !formData.title) {
        return (
            <div className="create-recipe-page">
                <p className="form-error">{error}</p>

                <Link to={`/recipe/${id}`}>
                    ← Back to Recipe
                </Link>
            </div>
        );
    }

    return (
        <div className="create-recipe-page">

            <div className="create-recipe-header">

                <Link to="/" className="logo">
                    recipe<span>box.</span>
                </Link>

                <Link to={`/recipe/${id}`} className="back-home">
                    ← Back to Recipe
                </Link>

            </div>

            <div className="create-recipe-container">

                <div className="create-recipe-heading">

                    <span className="section-label">
                        UPDATE YOUR CREATION
                    </span>

                    <h1>
                        Make it even
                        <br />
                        <span>more delicious.</span>
                    </h1>

                    <p>
                        Update your recipe and share your latest version
                        with the RecipeBox community.
                    </p>

                </div>

                <form
                    className="create-recipe-form"
                    onSubmit={handleSubmit}
                >

                    {/* BASIC DETAILS */}

                    <section className="form-section">

                        <h2>01. The basics</h2>

                        <label>Recipe Title *</label>

                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />

                        <label>Description *</label>

                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />

                    </section>

                    {/* IMAGE */}

                    <section className="form-section">

                        <h2>02. Food photography</h2>

                        <label className="image-upload-box">

                            {preview ? (
                                <img
                                    src={preview}
                                    alt="Recipe preview"
                                    className="recipe-image-preview"
                                />
                            ) : (
                                <div className="upload-placeholder">
                                    <span>📷</span>
                                    <h3>Upload your food photo</h3>
                                    <p>
                                        JPG, PNG or WebP · Maximum 5 MB
                                    </p>
                                </div>
                            )}

                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                hidden
                            />

                        </label>

                        <p className="form-description">
                            Choose a new image only if you want to replace
                            the existing one.
                        </p>

                    </section>

                    {/* INGREDIENTS */}

                    <section className="form-section">

                        <h2>03. Ingredients</h2>

                        <p className="form-description">
                            Update the ingredients for your dish.
                        </p>

                        {formData.ingredients.map((ingredient, index) => (

                            <div
                                className="ingredient-row"
                                key={index}
                            >

                                <input
                                    type="text"
                                    placeholder="Ingredient"
                                    value={ingredient.name}
                                    onChange={(e) =>
                                        handleIngredientChange(
                                            index,
                                            'name',
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <input
                                    type="text"
                                    placeholder="Quantity"
                                    value={ingredient.quantity}
                                    onChange={(e) =>
                                        handleIngredientChange(
                                            index,
                                            'quantity',
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <input
                                    type="text"
                                    placeholder="Unit"
                                    value={ingredient.unit}
                                    onChange={(e) =>
                                        handleIngredientChange(
                                            index,
                                            'unit',
                                            e.target.value
                                        )
                                    }
                                />

                                <button
                                    type="button"
                                    className="remove-btn"
                                    onClick={() => removeIngredient(index)}
                                >
                                    ×
                                </button>

                            </div>

                        ))}

                        <button
                            type="button"
                            className="add-btn"
                            onClick={addIngredient}
                        >
                            + Add Ingredient
                        </button>

                    </section>

                    {/* INSTRUCTIONS */}

                    <section className="form-section">

                        <h2>04. Cooking instructions</h2>

                        <p className="form-description">
                            Update your cooking steps.
                        </p>

                        {formData.instructions.map((instruction, index) => (

                            <div
                                className="instruction-row"
                                key={index}
                            >

                                <span className="step-number">
                                    {index + 1}
                                </span>

                                <textarea
                                    placeholder={`Describe step ${index + 1}...`}
                                    value={instruction}
                                    onChange={(e) =>
                                        handleInstructionChange(
                                            index,
                                            e.target.value
                                        )
                                    }
                                    required
                                />

                                <button
                                    type="button"
                                    className="remove-btn"
                                    onClick={() => removeInstruction(index)}
                                >
                                    ×
                                </button>

                            </div>

                        ))}

                        <button
                            type="button"
                            className="add-btn"
                            onClick={addInstruction}
                        >
                            + Add Step
                        </button>

                    </section>

                    {/* RECIPE DETAILS */}

                    <section className="form-section">

                        <h2>05. Recipe details</h2>

                        <div className="recipe-details-grid">

                            <div>

                                <label>Category *</label>

                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    required
                                >

                                    <option value="">
                                        Select category
                                    </option>

                                    <option value="Breakfast">Breakfast</option>
                                    <option value="Lunch">Lunch</option>
                                    <option value="Dinner">Dinner</option>
                                    <option value="Italian">Italian</option>
                                    <option value="Dessert">Dessert</option>
                                    <option value="Healthy">Healthy</option>
                                    <option value="Snacks">Snacks</option>
                                    <option value="Other">Other</option>

                                </select>

                            </div>

                            <div>

                                <label>Cooking Time (minutes) *</label>

                                <input
                                    type="number"
                                    name="cookingTime"
                                    min="1"
                                    value={formData.cookingTime}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                            <div>

                                <label>Difficulty</label>

                                <select
                                    name="difficulty"
                                    value={formData.difficulty}
                                    onChange={handleChange}
                                >
                                    <option value="Easy">Easy</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Hard">Hard</option>
                                </select>

                            </div>

                            <div>

                                <label>Servings</label>

                                <input
                                    type="number"
                                    name="servings"
                                    min="1"
                                    value={formData.servings}
                                    onChange={handleChange}
                                    required
                                />

                            </div>

                        </div>

                        <label>Tags</label>

                        <input
                            type="text"
                            placeholder="Italian, Pasta, Dinner"
                            value={formData.tags.join(', ')}
                            onChange={handleTagsChange}
                        />

                    </section>

                    {/* ERROR */}

                    {error && (
                        <div className="form-error">
                            {error}
                        </div>
                    )}

                    {/* BUTTONS */}

                    <button
                        type="submit"
                        className="publish-btn"
                        disabled={saving}
                    >
                        {saving
                            ? 'Saving changes...'
                            : 'Save Changes ↗'
                        }
                    </button>

                    <p className="publish-note">
                        Your recipe, your story. ♡
                    </p>

                </form>

            </div>

        </div>
    );
}

export default EditRecipe;