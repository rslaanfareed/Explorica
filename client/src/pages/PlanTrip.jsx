import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    Compass,
    ArrowLeft,
    ArrowRight,
    MapPin,
    CalendarDays,
    Users,
    Wallet,
    Search
} from 'lucide-react';

import api from '../services/api';

function PlanTrip() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        destination: '',
        startDate: '',
        endDate: '',
        travellers: '1',
        budget: ''
    });

    const [baseQuery, setBaseQuery] = useState('');
    const [baseResults, setBaseResults] = useState([]);
    const [baseLocation, setBaseLocation] = useState(null);

    const [searching, setSearching] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const searchBase = async (e) => {
        e.preventDefault();

        if (baseQuery.trim().length < 3) {
            setError('Enter at least 3 characters to search.');
            return;
        }

        try {
            setSearching(true);
            setError('');
            setBaseLocation(null);

            const response = await api.get('/places/search', {
                params: {
                    q: `${baseQuery}, ${form.destination}`
                }
            });

            setBaseResults(response.data.places || []);

            if (!response.data.places?.length) {
                setError('No locations found. Try another search.');
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Location search failed.'
            );
        } finally {
            setSearching(false);
        }
    };

    const selectBase = (place) => {
        setBaseLocation({
            name: place.name,
            address: place.address,
            latitude: Number(place.latitude),
            longitude: Number(place.longitude)
        });

        setBaseQuery(place.name);
        setBaseResults([]);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!baseLocation) {
            setError(
                'Search for and select your hotel, hostel or home location.'
            );
            return;
        }

        if (form.endDate < form.startDate) {
            setError('End date cannot be before start date.');
            return;
        }

        try {
            setSaving(true);

            const response = await api.post('/trips', {
                ...form,
                travellers: Number(form.travellers),
                budget: Number(form.budget),
                baseLocation
            });

            navigate(`/trips/${response.data.trip._id}`);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to create trip.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="plan-trip-page">

            <nav className="navbar">
                <Link to="/" className="logo">
                    <Compass size={27} />
                    <span>
                        explorica<span className="logo-dot">.</span>
                    </span>
                </Link>

                <Link to="/dashboard" className="login-link">
                    <ArrowLeft size={16} />
                    Dashboard
                </Link>
            </nav>

            <main className="plan-trip-content">

                <span className="section-tag">START EXPLORING</span>

                <h1>Plan your next trip</h1>

                <p>
                    Set your destination, dates and daily starting point.
                </p>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form
                    className="trip-details-form"
                    onSubmit={handleSubmit}
                >

                    <div className="trip-form-group">
                        <label>
                            <MapPin size={16} />
                            Destination
                        </label>

                        <input
                            name="destination"
                            value={form.destination}
                            onChange={handleChange}
                            placeholder="e.g. Lahore, Pakistan"
                            required
                        />
                    </div>

                    <div className="trip-form-row">

                        <div className="trip-form-group">
                            <label>
                                <CalendarDays size={16} />
                                Start date
                            </label>

                            <input
                                type="date"
                                name="startDate"
                                value={form.startDate}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="trip-form-group">
                            <label>
                                <CalendarDays size={16} />
                                End date
                            </label>

                            <input
                                type="date"
                                name="endDate"
                                value={form.endDate}
                                onChange={handleChange}
                                min={form.startDate}
                                required
                            />
                        </div>

                    </div>

                    <div className="trip-form-row">

                        <div className="trip-form-group">
                            <label>
                                <Users size={16} />
                                Travellers
                            </label>

                            <input
                                type="number"
                                name="travellers"
                                min="1"
                                value={form.travellers}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="trip-form-group">
                            <label>
                                <Wallet size={16} />
                                Budget
                            </label>

                            <input
                                type="number"
                                name="budget"
                                min="0"
                                value={form.budget}
                                onChange={handleChange}
                                placeholder="Total budget"
                                required
                            />
                        </div>

                    </div>

                    <div className="trip-form-group">

                        <label>
                            <MapPin size={16} />
                            Hotel, hostel or home
                        </label>

                        <div className="place-search">

                            <input
                                value={baseQuery}
                                onChange={(e) => {
                                    setBaseQuery(e.target.value);
                                    setBaseLocation(null);
                                }}
                                placeholder="Search your accommodation"
                            />

                            <button
                                type="button"
                                onClick={searchBase}
                                disabled={searching}
                            >
                                <Search size={16} />

                                {searching
                                    ? 'Searching...'
                                    : 'Search'}
                            </button>

                        </div>

                        {baseResults.length > 0 && (
                            <div className="place-search-results">

                                {baseResults.map(place => (
                                    <button
                                        type="button"
                                        className="place-result"
                                        key={place.id}
                                        onClick={() => selectBase(place)}
                                    >
                                        <strong>{place.name}</strong>
                                        <span>{place.address}</span>
                                    </button>
                                ))}

                            </div>
                        )}

                        {baseLocation && (
                            <div className="selected-place">
                                <strong>{baseLocation.name}</strong>
                                <span>{baseLocation.address}</span>
                            </div>
                        )}

                        <small>
                            Daily routes will start and finish here by default.
                            You can choose different points for individual days.
                        </small>

                    </div>

                    <button
                        type="submit"
                        className="trip-submit"
                        disabled={saving}
                    >
                        {saving ? 'Creating trip...' : 'Create Trip'}
                        <ArrowRight size={17} />
                    </button>

                </form>

            </main>

        </div>
    );
}

export default PlanTrip;