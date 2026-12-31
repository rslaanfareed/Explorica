
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import {
    Compass, MapPin, Plane, Bookmark, Plus,
    ArrowRight, LogOut, CalendarDays, Users, Wallet
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Dashboard() {
    const { user, logout } = useAuth();

    const [trips, setTrips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchTrips = async () => {
            try {
                const response = await api.get('/trips');
                setTrips(response.data.trips);
            } catch (err) {
                setError(err.response?.data?.message || 'Unable to load trips.');
            } finally {
                setLoading(false);
            }
        };

        fetchTrips();
    }, []);

    const formatDate = (date) =>
        new Date(date).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });

    return (
        <div className="dashboard">
            <nav className="navbar">
                <Link to="/" className="logo">
                    <Compass size={27} />
                    <span>explorica<span className="logo-dot">.</span></span>
                </Link>

                <div className="nav-actions">
                    <span className="login-link">{user?.name}</span>
                    <button className="nav-button" onClick={logout}>
                        Logout <LogOut size={16} />
                    </button>
                </div>
            </nav>

            <main className="dashboard-content">
                <section className="dashboard-welcome">
                    <div>
                        <span className="section-tag">YOUR TRAVEL SPACE</span>
                        <h1>Welcome back, {user?.name}.</h1>
                        <p>Your next adventure is waiting. Start planning your journey with Explorica.</p>
                    </div>

                    <Link to="/plan-trip" className="primary-button">
                        <Plus size={18} /> Plan a trip
                    </Link>
                </section>

                <section className="dashboard-stats">
                    <div className="dashboard-card">
                        <div className="dashboard-card-icon"><Plane size={23} /></div>
                        <h3>My Trips</h3>
                        <p>{trips.length} planned {trips.length === 1 ? 'trip' : 'trips'}</p>
                    </div>

                    <div className="dashboard-card">
                        <div className="dashboard-card-icon"><Bookmark size={23} /></div>
                        <h3>Saved Places</h3>
                        <p>0 bookmarked places</p>
                    </div>

                    <div className="dashboard-card">
                        <div className="dashboard-card-icon"><MapPin size={23} /></div>
                        <h3>Destinations</h3>
                        <p>Discover somewhere new</p>
                    </div>
                </section>

                <section className="dashboard-section">
                    <div className="section-heading">
                        <div>
                            <span className="section-tag">YOUR JOURNEYS</span>
                            <h2>My planned trips.</h2>
                            <p>All your travel plans in one place.</p>
                        </div>

                        {trips.length > 0 && (
                            <Link to="/plan-trip" className="view-all">
                                Add another trip <ArrowRight size={17} />
                            </Link>
                        )}
                    </div>

                    {loading && <div className="dashboard-empty">Loading your trips...</div>}

                    {!loading && error && (
                        <div className="dashboard-empty">{error}</div>
                    )}

                    {!loading && !error && trips.length === 0 && (
                        <div className="dashboard-empty">
                            <div className="empty-icon"><Compass size={38} /></div>
                            <h3>No trips planned yet</h3>
                            <p>You haven't created any trips. Start exploring and build your first itinerary.</p>
                            <Link to="/plan-trip" className="primary-button">
                                Plan your first trip <ArrowRight size={17} />
                            </Link>
                        </div>
                    )}

                    {!loading && !error && trips.length > 0 && (
                        <div className="trip-list">
                            {trips.map((trip) => (
                                <Link
                                    to={`/trips/${trip._id}`}
                                    className="saved-trip-card"
                                    key={trip._id}
                                >
                                    <div className="saved-trip-header">
                                        <div className="saved-trip-icon"><MapPin size={24} /></div>
                                        <span className="trip-status">{trip.status}</span>
                                    </div>

                                    <h3>{trip.destination}</h3>

                                    <div className="saved-trip-details">
                                        <div>
                                            <CalendarDays size={17} />
                                            <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
                                        </div>

                                        <div>
                                            <Users size={17} />
                                            <span>{trip.travellers} Travellers</span>
                                        </div>

                                        <div>
                                            <Wallet size={17} />
                                            <span>PKR {Number(trip.budget).toLocaleString('en-PK')}</span>
                                        </div>
                                    </div>

                                    <div className="trip-card-link">
                                        View trip details <ArrowRight size={16} />
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            <footer className="footer">
                <Link to="/" className="logo">
                    <Compass size={23} /> explorica.
                </Link>
                <p>Explore beyond the ordinary.</p>
                <span>© 2026 Explorica</span>
            </footer>
        </div>
    );
}

export default Dashboard;
