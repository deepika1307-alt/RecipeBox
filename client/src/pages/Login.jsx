import { useState } from 'react';
import { Link } from 'react-router-dom';

function Login() {

    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });

    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);

        try {
            const response = await fetch(
                'https://recipebox-backend-mhu5.onrender.com/api/auth/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            localStorage.setItem('token', data.token);

            localStorage.setItem(
                'user',
                JSON.stringify(data.user)
            );

            alert('Welcome back to RecipeBox!');

            window.location.href = '/';

        } catch (error) {

            console.error('Login Error:', error);

            alert('Unable to connect to server.');

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="auth-page">

            <div className="auth-card">

                <h1>Welcome Back!</h1>

                <p>
                    Continue your RecipeBox journey.
                </p>

                <form onSubmit={handleSubmit}>

                    <input
                        type="email"
                        name="email"
                        placeholder="Email address"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>

                </form>

                <p className="auth-link">
                    Don't have an account?{' '}
                    <Link to="/register">
                        Sign up
                    </Link>
                </p>

                <p className="auth-link">
                    <Link to="/">
                        ← Back to Home
                    </Link>
                </p>

            </div>

        </div>

    );
}

export default Login;   