
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import {
    Compass,
    ArrowLeft,
    ArrowRight,
    MapPin,
    CalendarDays,
    Users,
    Wallet,
    Search,
    AlertTriangle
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

    const [existingTrips, setExistingTrips] = useState([]);
    const [tripsLoaded, setTripsLoaded] = useState(false);
    const [tripsLoadError, setTripsLoadError] = useState(false);

    const [searching, setSearching] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // Get today's date according to Pakistan local time.
    const getTodayDate = () => {
        const parts = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Karachi',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date());

        const values = {};

        parts.forEach(part => {
            values[part.type] = part.value;
        });

        return `${values.year}-${values.month}-${values.day}`;
    };

    const today = getTodayDate();

    // Load existing trips when the page opens.
    useEffect(() => {
        const fetchExistingTrips = async () => {
            try {
                const response = await api.get('/trips');

                setExistingTrips(response.data.trips || []);
                setTripsLoadError(false);

            } catch (err) {
                console.error('Unable to load existing trips:', err);
                setTripsLoadError(true);

            } finally {
                setTripsLoaded(true);
            }
        };

        fetchExistingTrips();
    }, []);

    // Convert a date into a comparable calendar-day value.
    const getDateValue = (date) => {
        if (!date) return null;

        const value = new Date(date);

        if (Number.isNaN(value.getTime())) {
            return null;
        }

        return Date.UTC(
            value.getUTCFullYear(),
            value.getUTCMonth(),
            value.getUTCDate()
        );
    };

    // Detect conflicts even while the user is still selecting dates.
    const overlappingTrip = (() => {
        const startSelected = !!form.startDate;
        const endSelected = !!form.endDate;

        if (!startSelected && !endSelected) {
            return null;
        }

        if (
            startSelected &&
            endSelected &&
            form.endDate < form.startDate
        ) {
            return null;
        }

        const newStart = startSelected
            ? getDateValue(form.startDate)
            : null;

        const newEnd = endSelected
            ? getDateValue(form.endDate)
            : null;

        if (
            (startSelected && newStart === null) ||
            (endSelected && newEnd === null)
        ) {
            return null;
        }

        return existingTrips.find(trip => {
            const existingStart = getDateValue(trip.startDate);
            const existingEnd = getDateValue(trip.endDate);

            if (
                existingStart === null ||
                existingEnd === null
            ) {
                return false;
            }

            // Both dates selected: check the entire date range.
            if (startSelected && endSelected) {
                return (
                    newStart <= existingEnd &&
                    newEnd >= existingStart
                );
            }

            // Only start date selected: warn if it falls inside a trip.
            if (startSelected) {
                return (
                    newStart >= existingStart &&
                    newStart <= existingEnd
                );
            }

            // Only end date selected: warn if it falls inside a trip.
            return (
                newEnd >= existingStart &&
                newEnd <= existingEnd
            );
        }) || null;
    })();

    const invalidDateRange =
        form.startDate &&
        form.endDate &&
        form.endDate < form.startDate;

    const pastStartDate =
        form.startDate &&
        form.startDate < today;

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            timeZone: 'UTC'
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

        setError('');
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

        if (!form.destination.trim()) {
            setError('Please enter your destination.');
            return;
        }

        if (!form.startDate || !form.endDate) {
            setError('Please select both trip dates.');
            return;
        }

        if (pastStartDate) {
            setError(
                'Trip start date cannot be in the past. Choose today or a future date.'
            );
            return;
        }

        if (invalidDateRange) {
            setError('End date cannot be before start date.');
            return;
        }

        if (!tripsLoaded) {
            setError('Please wait while we check your existing trips.');
            return;
        }

        if (tripsLoadError) {
            setError(
                'Unable to check your existing trips. Please refresh the page and try again.'
            );
            return;
        }

        if (overlappingTrip) {
            setError(
                `These dates overlap with your existing trip to ${overlappingTrip.destination}. Please choose different dates.`
            );
            return;
        }

        if (
            !Number.isInteger(Number(form.travellers)) ||
            Number(form.travellers) < 1
        ) {
            setError('Enter a valid number of travellers.');
            return;
        }

        if (
            form.budget === '' ||
            !Number.isFinite(Number(form.budget)) ||
            Number(form.budget) < 0
        ) {
            setError('Enter a valid trip budget.');
            return;
        }

        if (!baseLocation) {
            setError(
                'Search for and select your hotel, hostel or home location.'
            );
            return;
        }

        try {
            setSaving(true);

            const response = await api.post('/trips', {
                ...form,
                destination: form.destination.trim(),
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

    const dateConflict = overlappingTrip || pastStartDate;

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
                    <div className="auth-error" role="alert">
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
                                min={today}
                                onChange={handleChange}
                                required
                                aria-invalid={
                                    !!overlappingTrip || !!pastStartDate
                                }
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
                                min={form.startDate || today}
                                onChange={handleChange}
                                required
                                aria-invalid={
                                    !!overlappingTrip || !!invalidDateRange
                                }
                            />
                        </div>

                    </div>

                    {form.startDate && !tripsLoaded && (
                        <div className="trip-date-checking">
                            Checking your existing trips...
                        </div>
                    )}

                    {pastStartDate && (
                        <div className="trip-date-warning" role="alert">
                            <AlertTriangle size={19} />

                            <div>
                                <strong>This start date has already passed.</strong>
                                <p>
                                    Choose today or a future date to plan your trip.
                                </p>
                            </div>
                        </div>
                    )}

                    {invalidDateRange && (
                        <div className="trip-date-warning" role="alert">
                            <AlertTriangle size={18} />

                            <span>
                                End date cannot be before start date.
                            </span>
                        </div>
                    )}

                    {overlappingTrip && (
                        <div className="trip-date-warning" role="alert">
                            <AlertTriangle size={19} />

                            <div>
                                <strong>These dates are unavailable.</strong>

                                <p>
                                    They overlap with your existing trip to{' '}
                                    <strong>
                                        {overlappingTrip.destination}
                                    </strong>.
                                </p>

                                <p>
                                    Existing trip: {formatDate(overlappingTrip.startDate)}
                                    {' – '}
                                    {formatDate(overlappingTrip.endDate)}
                                </p>

                                <span>
                                    Choose dates outside this period.
                                </span>
                            </div>
                        </div>
                    )}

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
                                step="1"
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
                                step="1"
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
                        disabled={
                            saving ||
                            searching ||
                            !tripsLoaded ||
                            tripsLoadError ||
                            !!dateConflict ||
                            !!invalidDateRange
                        }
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
