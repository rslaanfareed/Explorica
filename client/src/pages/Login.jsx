
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Compass, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState({
        email: '',
        password: ''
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

        try {
            setLoading(true);

            await login({
                email: form.email.trim().toLowerCase(),
                password: form.password
            });

            navigate('/');
        } catch (err) {
            console.error('Login error:', err.response?.data || err.message);

            setError(
                err.response?.data?.message ||
                'Login failed. Please check your credentials.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-visual">
                <img
                    src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200"
                    alt="Beautiful mountain landscape"
                />

                <Link to="/" className="auth-brand">
                    <Compass size={28} />
                    explorica.
                </Link>

                <div className="auth-caption">
                    <span>WELCOME BACK</span>
                    <h2>Your next adventure is waiting.</h2>
                    <p>Pick up where your journey left off.</p>
                </div>
            </div>

            <div className="auth-form-container">
                <div style={{ width: '100%', maxWidth: '430px' }}>
                    <Link to="/" className="auth-mobile-logo">
                        <Compass size={25} />
                        explorica.
                    </Link>

                    <div className="auth-form">
                        <span className="section-tag">WELCOME BACK</span>

                        <h1>Log in to Explorica</h1>

                        <p className="auth-description">
                            Enter your details to access your account
                            and continue exploring.
                        </p>

                        <form onSubmit={handleSubmit}>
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
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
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

                            {error && (
                                <div className="auth-error">{error}</div>
                            )}

                            <button
                                type="submit"
                                className="auth-submit"
                                disabled={loading}
                            >
                                {loading ? 'Logging in...' : 'Log in'}
                                {!loading && <ArrowRight size={18} />}
                            </button>
                        </form>

                        <p className="auth-switch">
                            Don't have an account?
                            <Link to="/register"> Create account</Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;
