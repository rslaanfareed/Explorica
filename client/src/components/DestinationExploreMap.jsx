
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Polyline,
    useMap
} from 'react-leaflet';
import L from 'leaflet';
import {
    MapPin,
    Plus,
    X,
    Navigation,
    Route,
    LoaderCircle,
    CheckCircle
} from 'lucide-react';

import api from '../services/api';
import 'leaflet/dist/leaflet.css';
import './DestinationExploreMap.css';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

const attractionCoordinates = {
    islamabad: {
        'Faisal Mosque': [33.7295, 73.0372],
        'Daman-e-Koh': [33.7438, 73.0551],
        'Pakistan Monument': [33.6939, 73.0689],
        'Rawal Lake': [33.6935, 73.1260]
    },
    lahore: {
        'Badshahi Mosque': [31.5880, 74.3100],
        'Lahore Fort': [31.5880, 74.3150],
        'Shalimar Gardens': [31.5795, 74.3667],
        'Fort Road Food Street': [31.5887, 74.3117]
    },
    karachi: {
        'Clifton Beach': [24.8138, 67.0305],
        'Mazar-e-Quaid': [24.8742, 67.0398],
        'Mohatta Palace': [24.8138, 67.0347],
        'Frere Hall': [24.8479, 67.0302]
    },
    'hunza-valley': {
        'Attabad Lake': [36.3650, 74.8680],
        'Baltit Fort': [36.3250, 74.6690],
        'Passu Cones': [36.4760, 74.8810],
        'Eagle’s Nest': [36.3160, 74.6790]
    },
    skardu: {
        'Shangrila Lake': [35.4210, 75.4420],
        'Upper Kachura Lake': [35.4300, 75.4500],
        'Katpana Cold Desert': [35.2970, 75.6200],
        'Deosai National Park': [35.0300, 75.4500]
    },
    murree: {
        'Mall Road': [33.9070, 73.3940],
        'Kashmir Point': [33.9100, 73.3970],
        'Pindi Point': [33.9010, 73.3980],
        'Patriata': [33.8500, 73.4500]
    },
    istanbul: {
        'Hagia Sophia': [41.0086, 28.9802],
        'Blue Mosque': [41.0054, 28.9768],
        'Topkapi Palace': [41.0115, 28.9833],
        'Grand Bazaar': [41.0107, 28.9680]
    },
    dubai: {
        'Burj Khalifa': [25.1972, 55.2744],
        'Dubai Mall': [25.1985, 55.2796],
        'Palm Jumeirah': [25.1124, 55.1390],
        'Dubai Marina': [25.0805, 55.1403]
    },
    cappadocia: {
        'Göreme Open Air Museum': [38.6400, 34.8450],
        'Uchisar Castle': [38.6300, 34.8050],
        'Love Valley': [38.6650, 34.8350],
        'Pasabag': [38.6760, 34.8520]
    },
    paris: {
        'Eiffel Tower': [48.8584, 2.2945],
        'Louvre Museum': [48.8606, 2.3376],
        'Notre-Dame Cathedral': [48.8530, 2.3499],
        'Arc de Triomphe': [48.8738, 2.2950]
    },
    london: {
        'Big Ben': [51.5007, -0.1246],
        'Tower of London': [51.5081, -0.0759],
        'British Museum': [51.5194, -0.1270],
        'London Eye': [51.5033, -0.1195]
    },
    'kuala-lumpur': {
        'Petronas Twin Towers': [3.1579, 101.7116],
        'Batu Caves': [3.2379, 101.6840],
        'KL Tower': [3.1528, 101.7038],
        'Merdeka Square': [3.1478, 101.6935]
    }
};

function FitMap({ places }) {
    const map = useMap();

    useEffect(() => {
        const valid = places.filter(
            place => place.latitude && place.longitude
        );

        if (valid.length === 1) {
            map.setView(
                [valid[0].latitude, valid[0].longitude],
                13
            );
        } else if (valid.length > 1) {
            const bounds = L.latLngBounds(
                valid.map(place => [
                    place.latitude,
                    place.longitude
                ])
            );

            map.fitBounds(bounds, { padding: [35, 35] });
        }
    }, [places, map]);

    return null;
}

function getTripDays(trip) {
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);

    if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime())
    ) {
        return 1;
    }

    return Math.max(
        1,
        Math.floor((end - start) / 86400000) + 1
    );
}

function DestinationExploreMap({ destination, destinationSlug }) {
    const [selectedPlace, setSelectedPlace] = useState(null);
    const [trips, setTrips] = useState([]);
    const [selectedTrip, setSelectedTrip] = useState('');
    const [selectedDay, setSelectedDay] = useState('1');
    const [showTripPicker, setShowTripPicker] = useState(false);
    const [loadingTrips, setLoadingTrips] = useState(false);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [addedPlaces, setAddedPlaces] = useState([]);

    const coordinates = attractionCoordinates[destinationSlug] || {};

    const places = useMemo(() => {
        return (destination?.attractions || [])
            .map(place => {
                const position = coordinates[place.name];

                if (!position) return null;

                return {
                    ...place,
                    latitude: position[0],
                    longitude: position[1]
                };
            })
            .filter(Boolean);
    }, [destination, destinationSlug]);

    const center = places.length
        ? [places[0].latitude, places[0].longitude]
        : [33.6844, 73.0479];

    const selectedTripData = trips.find(
        trip => trip._id === selectedTrip
    );

    const totalDays = selectedTripData
        ? getTripDays(selectedTripData)
        : 1;

    const loadTrips = async () => {
        setLoadingTrips(true);
        setError('');
        setMessage('');

        try {
            const response = await api.get('/trips');
            const tripList = response.data.trips || [];

            setTrips(tripList);

            if (tripList.length > 0) {
                setSelectedTrip(tripList[0]._id);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load your trips.'
            );
        } finally {
            setLoadingTrips(false);
        }
    };

    const openTripPicker = async place => {
        setSelectedPlace(place);
        setShowTripPicker(true);
        setMessage('');
        setError('');

        if (!localStorage.getItem('token')) {
            setError('Please log in to add places to a trip.');
            return;
        }

        await loadTrips();
    };

    const addPlaceToTrip = async () => {
        if (!selectedTrip || !selectedPlace) {
            setError('Select a trip first.');
            return;
        }

        setSaving(true);
        setError('');
        setMessage('');

        try {
            await api.post(`/itinerary/${selectedTrip}`, {
                placeName: selectedPlace.name,
                category: selectedPlace.category || 'Attraction',
                dayNumber: Number(selectedDay),
                address: '',
                notes: `Added from the ${destination.name} destination guide.`,
                estimatedCost: 0,
                latitude: selectedPlace.latitude,
                longitude: selectedPlace.longitude
            });

            setAddedPlaces(current => [
                ...current,
                `${selectedTrip}-${selectedPlace.name}-${selectedDay}`
            ]);

            setMessage(
                `${selectedPlace.name} added to Day ${selectedDay}.`
            );

            setShowTripPicker(false);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to add this place. Please try again.'
            );
        } finally {
            setSaving(false);
        }
    };

    const routeCoordinates = places.map(place => [
        place.latitude,
        place.longitude
    ]);

    return (
        <section className="destination-map-section" id="explore-map">
            <div className="destination-map-heading">
                <div>
                    <span className="destination-map-eyebrow">
                        EXPLORE THE CITY
                    </span>

                    <h2>Explore {destination.name} on the Map</h2>

                    <p>
                        Select a marker to discover an attraction
                        and add it to your travel itinerary.
                    </p>
                </div>

                <div className="destination-map-count">
                    <MapPin size={17} />
                    {places.length} mapped places
                </div>
            </div>

            <div className="destination-map-layout">
                <div className="destination-map">
                    <MapContainer
                        center={center}
                        zoom={12}
                        scrollWheelZoom={true}
                        className="destination-leaflet-map"
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        <FitMap places={places} />

                        {places.map(place => (
                            <Marker
                                key={place.name}
                                position={[
                                    place.latitude,
                                    place.longitude
                                ]}
                                eventHandlers={{
                                    click: () => setSelectedPlace(place)
                                }}
                            >
                                <Popup>
                                    <strong>{place.name}</strong>
                                    <p>{place.category}</p>
                                    <button
                                        type="button"
                                        onClick={() => openTripPicker(place)}
                                    >
                                        Add to My Trip
                                    </button>
                                </Popup>
                            </Marker>
                        ))}

                        {routeCoordinates.length > 1 && (
                            <Polyline
                                positions={routeCoordinates}
                                pathOptions={{
                                    color: '#e87543',
                                    weight: 3,
                                    dashArray: '7 8'
                                }}
                            />
                        )}
                    </MapContainer>
                </div>

                <div className="destination-map-sidebar">
                    <div className="destination-map-sidebar-title">
                        <div>
                            <Route size={19} />
                            <h3>Popular Attractions</h3>
                        </div>

                        <span>{places.length}</span>
                    </div>

                    <div className="destination-map-place-list">
                        {places.map(place => (
                            <button
                                type="button"
                                className={`destination-map-place ${
                                    selectedPlace?.name === place.name
                                        ? 'active'
                                        : ''
                                }`}
                                key={place.name}
                                onClick={() => setSelectedPlace(place)}
                            >
                                <span className="destination-map-place-icon">
                                    <MapPin size={17} />
                                </span>

                                <span>
                                    <strong>{place.name}</strong>
                                    <small>{place.category}</small>
                                </span>
                            </button>
                        ))}
                    </div>

                    {selectedPlace && (
                        <div className="destination-map-selected">
                            <button
                                type="button"
                                className="destination-map-close"
                                onClick={() => setSelectedPlace(null)}
                                aria-label="Close attraction details"
                            >
                                <X size={17} />
                            </button>

                            <span className="destination-map-eyebrow">
                                SELECTED PLACE
                            </span>

                            <h3>{selectedPlace.name}</h3>
                            <p>{selectedPlace.description}</p>

                            <button
                                type="button"
                                className="destination-map-add-button"
                                onClick={() => openTripPicker(selectedPlace)}
                            >
                                <Plus size={17} />
                                Add to My Trip
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {message && (
                <div className="destination-map-message success">
                    <CheckCircle size={17} />
                    {message}
                </div>
            )}

            {showTripPicker && (
                <div
                    className="destination-trip-modal-backdrop"
                    onClick={() => setShowTripPicker(false)}
                >
                    <div
                        className="destination-trip-modal"
                        onClick={event => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="destination-map-close"
                            onClick={() => setShowTripPicker(false)}
                        >
                            <X size={19} />
                        </button>

                        <span className="destination-map-eyebrow">
                            ADD TO ITINERARY
                        </span>

                        <h3>{selectedPlace?.name}</h3>

                        {!localStorage.getItem('token') ? (
                            <div className="destination-map-login-message">
                                <p>You need to log in before adding places.</p>
                                <Link to="/login">Log in to Explorica</Link>
                            </div>
                        ) : loadingTrips ? (
                            <div className="destination-map-loading">
                                <LoaderCircle size={20} />
                                Loading your trips...
                            </div>
                        ) : trips.length === 0 ? (
                            <div className="destination-map-login-message">
                                <p>You haven't created a trip yet.</p>
                                <Link to="/plan-trip">Create your first trip</Link>
                            </div>
                        ) : (
                            <>
                                <label htmlFor="destination-trip-select">
                                    Choose a trip
                                </label>

                                <select
                                    id="destination-trip-select"
                                    value={selectedTrip}
                                    onChange={event => {
                                        setSelectedTrip(event.target.value);
                                        setSelectedDay('1');
                                    }}
                                >
                                    {trips.map(trip => (
                                        <option
                                            key={trip._id}
                                            value={trip._id}
                                        >
                                            {trip.destination}
                                        </option>
                                    ))}
                                </select>

                                <label htmlFor="destination-day-select">
                                    Choose itinerary day
                                </label>

                                <select
                                    id="destination-day-select"
                                    value={selectedDay}
                                    onChange={event =>
                                        setSelectedDay(event.target.value)
                                    }
                                >
                                    {Array.from(
                                        { length: totalDays },
                                        (_, index) => index + 1
                                    ).map(day => (
                                        <option key={day} value={day}>
                                            Day {day}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    type="button"
                                    className="destination-map-add-button"
                                    onClick={addPlaceToTrip}
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <LoaderCircle size={17} />
                                    ) : (
                                        <Plus size={17} />
                                    )}

                                    {saving ? 'Adding...' : 'Add to itinerary'}
                                </button>
                            </>
                        )}

                        {error && (
                            <p className="destination-map-error">
                                {error}
                            </p>
                        )}
                    </div>
                </div>
            )}

            <p className="destination-map-attribution">
                Map data © OpenStreetMap contributors.
                Attraction coordinates are approximate.
            </p>
        </section>
    );
}

export default DestinationExploreMap;
