
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (form.password !== form.confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (form.password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        try {
            setLoading(true);

            await register({
                name: form.name.trim(),
                email: form.email.trim().toLowerCase(),
                password: form.password
            });

            navigate('/');
        } catch (err) {
            console.error('Registration error:', err.response?.data || err.message);

            setError(
                err.response?.data?.message ||
                'Registration failed. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-visual">
                <img
                    src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200"
                    alt="Beautiful travel destination"
                />

                <Link to="/" className="auth-brand">
                    <Compass size={28} />
                    explorica.
                </Link>

                <div className="auth-caption">
                    <span>YOUR JOURNEY BEGINS HERE</span>
                    <h2>Discover more.<br />Experience more.</h2>
                    <p>Every great adventure starts with a single step.</p>
                </div>
            </div>

            <div className="auth-form-container">
                <Link to="/" className="auth-mobile-logo">
                    <Compass size={25} />
                    explorica.
                </Link>

                <div className="auth-form">
                    <span className="section-tag">GET STARTED</span>

                    <h1>Create your account</h1>

                    <p className="auth-description">
                        Join Explorica and start planning your next adventure.
                    </p>

                    <form onSubmit={handleSubmit}>
                        <label>Full name</label>

                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your full name"
                            value={form.name}
                            onChange={handleChange}
                            autoComplete="name"
                            required
                        />

                        <label>Email address</label>

                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            autoComplete="email"
                            autoCapitalize="none"
                            spellCheck="false"
                            required
                        />

                        <label>Password</label>

                        <div className="password-field">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                placeholder="Create a password"
                                value={form.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                minLength={6}
                                required
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label="Toggle password visibility"
                            >
                                {showPassword ? <EyeOff /> : <Eye />}
                            </button>
                        </div>

                        <label>Confirm password</label>

                        <input
                            type={showPassword ? 'text' : 'password'}
                            name="confirmPassword"
                            placeholder="Confirm your password"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            autoComplete="new-password"
                            required
                        />

                        {error && (
                            <div className="auth-error">{error}</div>
                        )}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={loading}
                        >
                            {loading ? 'Creating account...' : 'Create account'}
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </form>

                    <p className="auth-switch">
                        Already have an account?
                        <Link to="/login"> Log in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;
