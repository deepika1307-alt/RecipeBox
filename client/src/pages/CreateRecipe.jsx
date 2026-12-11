import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function CreateRecipe() {

    const navigate = useNavigate();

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
    const [preview, setPreview] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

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

        updatedIngredients[index][field] = value;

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

    // PUBLISH RECIPE
    const handleSubmit = async (e) => {

        e.preventDefault();

        setError('');

        if (!image) {
            setError('Please upload a recipe image.');
            return;
        }

        if (
            formData.ingredients.some(
                (item) => !item.name.trim() ||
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

        setLoading(true);

        try {

            const token = localStorage.getItem('token');

            if (!token) {
                setError('Please log in before publishing a recipe.');
                navigate('/login');
                return;
            }

            // STEP 1: UPLOAD IMAGE TO CLOUDINARY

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
                throw new Error(uploadResult.message);
            }

            // STEP 2: CREATE RECIPE IN MONGODB

            const recipeData = {
                ...formData,
                image: uploadResult.imageUrl,
                cookingTime: Number(formData.cookingTime),
                servings: Number(formData.servings)
            };

            const recipeResponse = await fetch(
                'https://recipebox-backend-mhu5.onrender.com/api/recipes',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify(recipeData)
                }
            );

            const recipeResult = await recipeResponse.json();

            if (!recipeResponse.ok) {
                throw new Error(recipeResult.message);
            }

            alert('Your recipe has been published successfully!');

            navigate('/');

        } catch (error) {

            console.error('Recipe Creation Error:', error);

            setError(
                error.message || 'Something went wrong.'
            );

        } finally {

            setLoading(false);

        }

    };

    return (

        <div className="create-recipe-page">

            <div className="create-recipe-header">

                <Link to="/" className="logo">
                    recipe<span>box.</span>
                </Link>

                <Link to="/" className="back-home">
                    ← Back to Home
                </Link>

            </div>

            <div className="create-recipe-container">

                <div className="create-recipe-heading">

                    <span className="section-label">
                        SHARE YOUR CREATION
                    </span>

                    <h1>
                        Every recipe has
                        <br />
                        <span>a story to tell.</span>
                    </h1>

                    <p>
                        Share your favourite dish with the RecipeBox
                        community.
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
                            placeholder="e.g. Creamy Tuscan Pasta"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />

                        <label>Description *</label>

                        <textarea
                            name="description"
                            placeholder="Tell everyone what makes this recipe special..."
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />

                    </section>


                    {/* IMAGE UPLOAD */}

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

                    </section>


                    {/* INGREDIENTS */}

                    <section className="form-section">

                        <h2>03. Ingredients</h2>

                        <p className="form-description">
                            List everything needed to prepare your dish.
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
                            Guide everyone through your recipe, one step
                            at a time.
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

                                    <option value="Breakfast">
                                        Breakfast
                                    </option>

                                    <option value="Lunch">
                                        Lunch
                                    </option>

                                    <option value="Dinner">
                                        Dinner
                                    </option>

                                    <option value="Italian">
                                        Italian
                                    </option>

                                    <option value="Dessert">
                                        Dessert
                                    </option>

                                    <option value="Healthy">
                                        Healthy
                                    </option>

                                    <option value="Snacks">
                                        Snacks
                                    </option>

                                    <option value="Other">
                                        Other
                                    </option>

                                </select>

                            </div>


                            <div>

                                <label>Cooking Time (minutes) *</label>

                                <input
                                    type="number"
                                    name="cookingTime"
                                    placeholder="25"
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
                            placeholder="Italian, Pasta, Dinner (separate with commas)"
                            onChange={handleTagsChange}
                        />

                    </section>


                    {/* ERROR MESSAGE */}

                    {error && (

                        <div className="form-error">
                            {error}
                        </div>

                    )}


                    {/* PUBLISH BUTTON */}

                    <button
                        type="submit"
                        className="publish-btn"
                        disabled={loading}
                    >

                        {loading
                            ? 'Publishing your recipe...'
                            : 'Publish Recipe ↗'
                        }

                    </button>

                    <p className="publish-note">
                        Made with love. Shared with everyone. ♡
                    </p>

                </form>

            </div>

        </div>

    );

}

export default CreateRecipe;