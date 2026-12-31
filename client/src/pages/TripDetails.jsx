import { useEffect, useState } from 'react';

import {
    Link,
    useNavigate,
    useParams
} from 'react-router-dom';

import {
    Compass,
    ArrowLeft,
    MapPin,
    CalendarDays,
    Users,
    Wallet,
    Pencil,
    Trash2,
    Save,
    X,
    Plus,
    Search,
    Navigation
} from 'lucide-react';

import api from '../services/api';
import ItineraryMap from '../components/ItineraryMap';
import WeatherForecast from '../components/WeatherForecast';
import TripPdfExport from '../components/TripPdfExport';

const initialPlace = {
    placeName: '',
    category: 'Attraction',
    dayNumber: '1',
    address: '',
    notes: '',
    estimatedCost: ''
};

function TripDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [trip, setTrip] = useState(null);
    const [itinerary, setItinerary] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [editing, setEditing] = useState(false);
    const [showAddForm, setShowAddForm] = useState(false);

    const [error, setError] = useState('');

    const [form, setForm] = useState({});

    const [baseQuery, setBaseQuery] = useState('');
    const [baseResults, setBaseResults] = useState([]);
    const [baseLocation, setBaseLocation] = useState(null);

    const [searchQuery, setSearchQuery] = useState('');
    const [places, setPlaces] = useState([]);
    const [selectedPlace, setSelectedPlace] = useState(null);

    const [placeForm, setPlaceForm] = useState(initialPlace);

    // Load trip and itinerary
    const fetchTripData = async () => {
        try {
            setLoading(true);

            const [
                tripResponse,
                itineraryResponse
            ] = await Promise.all([
                api.get(`/trips/${id}`),
                api.get(`/itinerary/${id}`)
            ]);

            setTrip(tripResponse.data.trip);

            setItinerary(
                itineraryResponse.data.itinerary || []
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load trip.'
            );

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTripData();
    }, [id]);

    useEffect(() => {
        const refresh = () => fetchTripData();

        window.addEventListener(
            'explorica-itinerary-updated',
            refresh
        );

        return () => {
            window.removeEventListener(
                'explorica-itinerary-updated',
                refresh
            );
        };
    }, [id]);

    const totalDays = trip
        ? Math.max(
            1,
            Math.floor(
                (new Date(trip.endDate) -
                    new Date(trip.startDate)) / 86400000
            ) + 1
        )
        : 1;

    const totalCost = itinerary.reduce(
        (total, item) =>
            total + Number(item.estimatedCost || 0),
        0
    );

    const formatDate = date => {
        return new Date(date).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Start editing trip
    const startEditing = () => {
        setForm({
            destination: trip.destination,

            startDate: new Date(trip.startDate)
                .toISOString()
                .slice(0, 10),

            endDate: new Date(trip.endDate)
                .toISOString()
                .slice(0, 10),

            travellers: trip.travellers,
            budget: trip.budget
        });

        setBaseLocation(trip.baseLocation || null);

        setBaseQuery(
            trip.baseLocation?.name || ''
        );

        setEditing(true);
        setError('');
    };

    // Search for new base location
    const searchBase = async (e) => {
        e.preventDefault();

        if (baseQuery.trim().length < 3) {
            setError('Enter at least 3 characters to search.');
            return;
        }

        try {
            const response = await api.get('/places/search', {
                params: {
                    q: `${baseQuery}, ${form.destination || trip.destination}`
                }
            });

            setBaseResults(
                response.data.places || []
            );

            if (!response.data.places?.length) {
                setError('No locations found.');
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Location search failed.'
            );
        }
    };

    // Update trip
    const handleUpdate = async (e) => {
        e.preventDefault();
        setError('');

        if (!baseLocation) {
            setError(
                'Select a base location from the search results.'
            );
            return;
        }

        if (form.endDate < form.startDate) {
            setError(
                'End date cannot be before start date.'
            );
            return;
        }

        try {
            setSaving(true);

            const response = await api.put(`/trips/${id}`, {
                ...form,
                travellers: Number(form.travellers),
                budget: Number(form.budget),
                baseLocation
            });

            setTrip(response.data.trip);
            setEditing(false);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update trip.'
            );

        } finally {
            setSaving(false);
        }
    };

    // Delete trip
    const handleDeleteTrip = async () => {
        if (!window.confirm('Delete this entire trip?')) {
            return;
        }

        try {
            await api.delete(`/trips/${id}`);
            navigate('/dashboard');

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete trip.'
            );
        }
    };

    // Search attractions
    const searchAttractions = async (e) => {
        e.preventDefault();

        if (searchQuery.trim().length < 3) {
            setError('Enter at least 3 characters to search.');
            return;
        }

        try {
            const response = await api.get('/places/search', {
                params: {
                    q: `${searchQuery}, ${trip.destination}`
                }
            });

            setPlaces(
                response.data.places || []
            );

            if (!response.data.places?.length) {
                setError('No places found. Try another search.');
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Place search failed.'
            );
        }
    };

    // Select attraction
    const selectPlace = (place) => {
        setSelectedPlace(place);

        setPlaceForm({
            ...placeForm,
            placeName: place.name,
            address: place.address,
            category: 'Attraction'
        });

        setSearchQuery(place.name);
        setPlaces([]);
    };

    // Add attraction
    const handleAddPlace = async (e) => {
        e.preventDefault();
        setError('');

        if (!selectedPlace) {
            setError(
                'Select an attraction from the search results.'
            );
            return;
        }

        try {
            setSaving(true);

            const response = await api.post(
                `/itinerary/${id}`,
                {
                    ...placeForm,

                    dayNumber: Number(
                        placeForm.dayNumber
                    ),

                    estimatedCost: Number(
                        placeForm.estimatedCost || 0
                    ),

                    latitude: Number(
                        selectedPlace.latitude
                    ),

                    longitude: Number(
                        selectedPlace.longitude
                    )
                }
            );

            setItinerary(
                response.data.itinerary
            );

            setShowAddForm(false);
            setPlaces([]);
            setSelectedPlace(null);
            setSearchQuery('');
            setPlaceForm(initialPlace);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to add place.'
            );

        } finally {
            setSaving(false);
        }
    };

    // Delete attraction
    const handleDeletePlace = async (itemId) => {
        if (!window.confirm(
            'Remove this place from your itinerary?'
        )) {
            return;
        }

        try {
            const response = await api.delete(
                `/itinerary/${id}/${itemId}`
            );

            setItinerary(
                response.data.itinerary
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to remove place.'
            );
        }
    };

    if (loading) {
        return (
            <div className="trip-details-message">
                Loading trip...
            </div>
        );
    }

    if (!trip) {
        return (
            <div className="trip-details-message">
                <h2>Trip not found</h2>
                <p>{error}</p>
                <Link to="/dashboard">
                    Return to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="trip-details-page">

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

            <main className="trip-details-content">

                <div className="trip-details-heading">

                    <div>
                        <span className="section-tag">
                            YOUR JOURNEY
                        </span>

                        <h1>{trip.destination}</h1>

                        <p>
                            Manage your travel plans in one place.
                        </p>
                    </div>

                    {!editing && (
                        <div className="trip-actions">

                            <button
                                className="secondary-button"
                                onClick={startEditing}
                            >
                                <Pencil size={16} />
                                Edit Trip
                            </button>

                            <button
                                className="delete-button"
                                onClick={handleDeleteTrip}
                            >
                                <Trash2 size={16} />
                                Delete
                            </button>

                        </div>
                    )}

                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                {editing ? (

                    <form
                        className="trip-details-form"
                        onSubmit={handleUpdate}
                    >

                        <div className="trip-form-group">
                            <label>Destination</label>

                            <input
                                name="destination"
                                value={form.destination}
                                onChange={e =>
                                    setForm({
                                        ...form,
                                        destination: e.target.value
                                    })
                                }
                                required
                            />
                        </div>

                        <div className="trip-form-row">

                            <div className="trip-form-group">
                                <label>Start date</label>

                                <input
                                    type="date"
                                    name="startDate"
                                    value={form.startDate}
                                    onChange={e =>
                                        setForm({
                                            ...form,
                                            startDate: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="trip-form-group">
                                <label>End date</label>

                                <input
                                    type="date"
                                    name="endDate"
                                    value={form.endDate}
                                    onChange={e =>
                                        setForm({
                                            ...form,
                                            endDate: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                        </div>

                        <div className="trip-form-row">

                            <div className="trip-form-group">
                                <label>Travellers</label>

                                <input
                                    type="number"
                                    min="1"
                                    name="travellers"
                                    value={form.travellers}
                                    onChange={e =>
                                        setForm({
                                            ...form,
                                            travellers: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="trip-form-group">
                                <label>Budget</label>

                                <input
                                    type="number"
                                    min="0"
                                    name="budget"
                                    value={form.budget}
                                    onChange={e =>
                                        setForm({
                                            ...form,
                                            budget: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                        </div>

                        <div className="trip-form-group">

                            <label>
                                Hotel, hostel or home
                            </label>

                            <div className="place-search">

                                <input
                                    value={baseQuery}
                                    onChange={e => {
                                        setBaseQuery(e.target.value);
                                        setBaseLocation(null);
                                    }}
                                    placeholder="Search base location"
                                />

                                <button
                                    type="button"
                                    onClick={searchBase}
                                >
                                    <Search size={16} />
                                    Search
                                </button>

                            </div>

                            {baseResults.map(place => (
                                <button
                                    type="button"
                                    className="place-result"
                                    key={place.id}
                                    onClick={() => {
                                        setBaseLocation({
                                            name: place.name,
                                            address: place.address,
                                            latitude: Number(place.latitude),
                                            longitude: Number(place.longitude)
                                        });

                                        setBaseQuery(place.name);
                                        setBaseResults([]);
                                    }}
                                >
                                    <strong>{place.name}</strong>
                                    <span>{place.address}</span>
                                </button>
                            ))}

                            {baseLocation && (
                                <div className="selected-place">
                                    <strong>{baseLocation.name}</strong>
                                    <span>{baseLocation.address}</span>
                                </div>
                            )}

                        </div>

                        <div className="trip-actions">

                            <button
                                type="submit"
                                className="trip-submit"
                                disabled={saving}
                            >
                                <Save size={16} />

                                {saving
                                    ? 'Saving...'
                                    : 'Save Changes'
                                }
                            </button>

                            <button
                                type="button"
                                className="secondary-button"
                                onClick={() => setEditing(false)}
                            >
                                <X size={16} />
                                Cancel
                            </button>

                        </div>

                    </form>

                ) : (

                    <div className="trip-details-card">

                        <div className="trip-detail-item">
                            <CalendarDays size={19} />

                            <span>
                                {formatDate(trip.startDate)}
                                {' – '}
                                {formatDate(trip.endDate)}
                            </span>
                        </div>

                        <div className="trip-detail-item">
                            <Users size={19} />

                            <span>
                                {trip.travellers} traveller(s)
                            </span>
                        </div>

                        <div className="trip-detail-item">
                            <Wallet size={19} />

                            <span>
                                Budget: {Number(
                                    trip.budget
                                ).toLocaleString()}
                            </span>
                        </div>

                        <div className="trip-detail-item">
                            <Navigation size={19} />

                            <span>
                                Daily base: {
                                    trip.baseLocation?.name ||
                                    'Not set. Edit trip to add a base location.'
                                }
                            </span>
                        </div>

                    </div>

                )}

                <section className="itinerary-section">

                    <div className="itinerary-heading">

                        <div>
                            <span className="section-tag">
                                YOUR PLAN
                            </span>

                            <h2>Itinerary</h2>
                        </div>

                        <button
                            className="primary-button"
                            onClick={() =>
                                setShowAddForm(!showAddForm)
                            }
                        >
                            <Plus size={17} />
                            Add Place
                        </button>

                    </div>

                    {showAddForm && (
                        <form
                            className="add-place-form"
                            onSubmit={handleAddPlace}
                        >

                            <div className="place-search">

                                <input
                                    value={searchQuery}
                                    onChange={e => {
                                        setSearchQuery(e.target.value);
                                        setSelectedPlace(null);
                                    }}
                                    placeholder="Search attractions, landmarks or restaurants"
                                />

                                <button
                                    type="button"
                                    onClick={searchAttractions}
                                >
                                    <Search size={16} />
                                    Search
                                </button>

                            </div>

                            {places.length > 0 && (
                                <div className="place-search-results">

                                    {places.map(place => (
                                        <button
                                            type="button"
                                            className="place-result"
                                            key={place.id}
                                            onClick={() =>
                                                selectPlace(place)
                                            }
                                        >
                                            <strong>{place.name}</strong>
                                            <span>{place.address}</span>
                                        </button>
                                    ))}

                                </div>
                            )}

                            {selectedPlace && (
                                <div className="selected-place">
                                    <strong>{selectedPlace.name}</strong>
                                    <span>{selectedPlace.address}</span>
                                </div>
                            )}

                            <div className="trip-form-row">

                                <div className="trip-form-group">
                                    <label>Day</label>

                                    <select
                                        value={placeForm.dayNumber}
                                        onChange={e =>
                                            setPlaceForm({
                                                ...placeForm,
                                                dayNumber: e.target.value
                                            })
                                        }
                                    >
                                        {Array.from(
                                            { length: totalDays },
                                            (_, index) => (
                                                <option
                                                    key={index + 1}
                                                    value={index + 1}
                                                >
                                                    Day {index + 1}
                                                </option>
                                            )
                                        )}
                                    </select>
                                </div>

                                <div className="trip-form-group">
                                    <label>Estimated cost</label>

                                    <input
                                        type="number"
                                        min="0"
                                        value={placeForm.estimatedCost}
                                        onChange={e =>
                                            setPlaceForm({
                                                ...placeForm,
                                                estimatedCost: e.target.value
                                            })
                                        }
                                    />
                                </div>

                            </div>

                            <div className="trip-form-group">
                                <label>Notes</label>

                                <input
                                    value={placeForm.notes}
                                    onChange={e =>
                                        setPlaceForm({
                                            ...placeForm,
                                            notes: e.target.value
                                        })
                                    }
                                    placeholder="Optional notes"
                                />
                            </div>

                            <button
                                type="submit"
                                className="trip-submit"
                                disabled={saving || !selectedPlace}
                            >
                                {saving
                                    ? 'Adding...'
                                    : 'Add to Itinerary'
                                }
                            </button>

                        </form>
                    )}

                    <div className="itinerary-summary">

                        <strong>
                            {itinerary.length} planned places
                        </strong>

                        <span>
                            Estimated total: {
                                totalCost.toLocaleString()
                            }
                        </span>

                    </div>

                    <WeatherForecast
                        location={trip.baseLocation}
                        destination={trip.destination}
                    />

                    <TripPdfExport
                        trip={trip}
                        itinerary={itinerary}
                        totalDays={totalDays}
                    />

                    <div className="itinerary-map-section">

                        <div className="itinerary-map-heading">
                            <h3>Daily route planner</h3>
                        </div>

                        <ItineraryMap
                            items={itinerary}
                            tripId={id}
                            baseLocation={trip.baseLocation}
                            destination={trip.destination}
                        />

                    </div>

                    {Array.from(
                        { length: totalDays },
                        (_, index) => {
                            const day = index + 1;

                            const dayItems = itinerary.filter(
                                item =>
                                    Number(item.dayNumber) === day
                            );

                            const dayDate = new Date(trip.startDate);

                            dayDate.setDate(
                                dayDate.getDate() + index
                            );

                            const dayCost = dayItems.reduce(
                                (sum, item) =>
                                    sum + Number(
                                        item.estimatedCost || 0
                                    ),
                                0
                            );

                            return (
                                <div
                                    className="itinerary-day"
                                    key={day}
                                >

                                    <div className="itinerary-day-heading">

                                        <h3>Day {day}</h3>

                                        <span>
                                            {dayDate.toLocaleDateString(
                                                'en-GB',
                                                {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric'
                                                }
                                            )}
                                        </span>

                                        <span className="day-expense">
                                            {dayCost.toLocaleString()}
                                        </span>

                                    </div>

                                    {dayItems.length ? (

                                        dayItems.map(item => (
                                            <div
                                                className="itinerary-place"
                                                key={item._id}
                                            >

                                                <div className="itinerary-place-icon">
                                                    <MapPin size={19} />
                                                </div>

                                                <div className="itinerary-place-info">

                                                    <strong>
                                                        {item.placeName}
                                                    </strong>

                                                    <span>
                                                        {item.address}
                                                    </span>

                                                    {item.notes && (
                                                        <p>{item.notes}</p>
                                                    )}

                                                </div>

                                                <span className="itinerary-place-cost">
                                                    {Number(
                                                        item.estimatedCost || 0
                                                    ).toLocaleString()}
                                                </span>

                                                <button
                                                    type="button"
                                                    className="delete-button"
                                                    onClick={() =>
                                                        handleDeletePlace(
                                                            item._id
                                                        )
                                                    }
                                                >
                                                    <Trash2 size={15} />
                                                </button>

                                            </div>
                                        ))

                                    ) : (

                                        <p className="empty-day">
                                            No places added for this day yet.
                                        </p>

                                    )}

                                </div>
                            );
                        }
                    )}

                </section>

            </main>

            <footer className="footer">
                Explorica · Plan smarter, explore more.
            </footer>

        </div>
    );
}

export default TripDetails;