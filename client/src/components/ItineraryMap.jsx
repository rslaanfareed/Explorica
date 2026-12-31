
import { useEffect, useMemo, useState } from 'react';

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
    Route,
    RefreshCw,
    Clock,
    MapPin,
    Save,
    CheckCircle,
    FolderOpen,
    RotateCcw,
    Wallet,
    Gauge,
    MapPinned
} from 'lucide-react';

import api from '../services/api';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl:
        'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
});

// Automatically adjust map bounds
function MapUpdater({ geometry, points }) {
    const map = useMap();

    useEffect(() => {
        if (geometry?.coordinates?.length) {
            const bounds = L.latLngBounds(
                geometry.coordinates.map(([lng, lat]) => [lat, lng])
            );

            map.fitBounds(bounds, { padding: [35, 35] });
        } else if (points.length) {
            const bounds = L.latLngBounds(
                points.map(point => [
                    point.latitude,
                    point.longitude
                ])
            );

            map.fitBounds(bounds, { padding: [35, 35] });
        }
    }, [geometry, points, map]);

    return null;
}

// Search component for custom start/end locations
function LocationPicker({ label, value, destination, onChange }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [busy, setBusy] = useState(false);
    const [searchError, setSearchError] = useState('');

    const search = async (e) => {
        e.preventDefault();

        if (query.trim().length < 3) {
            setSearchError('Enter at least 3 characters.');
            return;
        }

        try {
            setBusy(true);
            setSearchError('');

            const response = await api.get('/places/search', {
                params: {
                    q: `${query}, ${destination}`
                }
            });

            setResults(response.data.places || []);

            if (!response.data.places?.length) {
                setSearchError('No locations found.');
            }
        } catch (error) {
            setSearchError(
                error.response?.data?.message ||
                'Location search failed.'
            );
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="trip-form-group">
            <label>{label}</label>

            <form className="place-search" onSubmit={search}>
                <input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search a different point"
                />

                <button type="submit" disabled={busy}>
                    {busy ? 'Searching...' : 'Search'}
                </button>
            </form>

            {searchError && (
                <small>{searchError}</small>
            )}

            {results.length > 0 && (
                <div className="place-search-results">
                    {results.map(place => (
                        <button
                            type="button"
                            className="place-result"
                            key={place.id}
                            onClick={() => {
                                onChange({
                                    name: place.name,
                                    address: place.address,
                                    latitude: Number(place.latitude),
                                    longitude: Number(place.longitude)
                                });

                                setQuery(place.name);
                                setResults([]);
                                setSearchError('');
                            }}
                        >
                            <strong>{place.name}</strong>
                            <span>{place.address}</span>
                        </button>
                    ))}
                </div>
            )}

            {value && (
                <small>Selected: {value.name}</small>
            )}
        </div>
    );
}

function ItineraryMap({
    items = [],
    tripId,
    baseLocation,
    destination
}) {
    const mapped = useMemo(() => {
        return items
            .filter(item =>
                item.latitude != null &&
                item.longitude != null &&
                Number.isFinite(Number(item.latitude)) &&
                Number.isFinite(Number(item.longitude))
            )
            .map(item => ({
                ...item,
                latitude: Number(item.latitude),
                longitude: Number(item.longitude)
            }));
    }, [items]);

    const availableDays = [
        ...new Set(mapped.map(item => Number(item.dayNumber)))
    ].sort((a, b) => a - b);

    const [selectedDay, setSelectedDay] = useState(
        availableDays[0] || 1
    );

    const [routeData, setRouteData] = useState(null);
    const [optimizing, setOptimizing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [loadingSaved, setLoadingSaved] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [error, setError] = useState('');

    const [startLocation, setStartLocation] = useState(
        baseLocation || null
    );

    const [endLocation, setEndLocation] = useState(
        baseLocation || null
    );

    // Editable estimated transport rate
    const [costPerKm, setCostPerKm] = useState(50);

    const dayPlaces = mapped.filter(
        item => Number(item.dayNumber) === Number(selectedDay)
    );

    // Reset endpoints when day or base location changes
    useEffect(() => {
        setStartLocation(baseLocation || null);
        setEndLocation(baseLocation || null);
        setRouteData(null);
        setIsSaved(false);
    }, [
        selectedDay,
        baseLocation?.latitude,
        baseLocation?.longitude
    ]);

    // Load saved route
    const loadSavedRoute = async () => {
        try {
            setLoadingSaved(true);
            setError('');

            const response = await api.get(
                `/routes/${tripId}/${selectedDay}/saved`
            );

            setRouteData(response.data);
            setStartLocation(response.data.startLocation);
            setEndLocation(response.data.endLocation);
            setIsSaved(true);

        } catch (err) {
            setRouteData(null);
            setIsSaved(false);

            if (err.response?.status !== 404) {
                setError(
                    err.response?.data?.message ||
                    'Unable to load saved route.'
                );
            }
        } finally {
            setLoadingSaved(false);
        }
    };

    useEffect(() => {
        if (
            tripId &&
            availableDays.includes(Number(selectedDay))
        ) {
            loadSavedRoute();
        }
    }, [tripId, selectedDay, items]);

    // Optimize route
    const optimizeRoute = async () => {
        if (!baseLocation) {
            setError('Add a base location to this trip first.');
            return;
        }

        if (!dayPlaces.length) {
            setError('Add at least one mapped attraction for this day.');
            return;
        }

        try {
            setOptimizing(true);
            setError('');

            const response = await api.get(
                `/routes/${tripId}/${selectedDay}`,
                {
                    params: {
                        startLocation: JSON.stringify(
                            startLocation || baseLocation
                        ),
                        endLocation: JSON.stringify(
                            endLocation || baseLocation
                        )
                    }
                }
            );

            setRouteData(response.data);
            setIsSaved(false);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to optimize route.'
            );
        } finally {
            setOptimizing(false);
        }
    };

    // Save optimized route
    const saveOptimizedRoute = async () => {
        if (!routeData) return;

        try {
            setSaving(true);
            setError('');

            await api.put(
                `/routes/${tripId}/${selectedDay}/order`,
                {
                    orderedPlaceIds: routeData.places.map(
                        place => place.id
                    ),
                    startLocation: routeData.startLocation,
                    endLocation: routeData.endLocation,
                    distance: routeData.distance,
                    duration: routeData.duration,
                    geometry: routeData.geometry
                }
            );

            await loadSavedRoute();

            window.dispatchEvent(
                new Event('explorica-itinerary-updated')
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save route.'
            );
        } finally {
            setSaving(false);
        }
    };

    const formatDistance = metres => {
        return metres >= 1000
            ? `${(metres / 1000).toFixed(2)} km`
            : `${Math.round(metres)} m`;
    };

    const formatDuration = seconds => {
        const minutes = Math.round(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const remaining = minutes % 60;

        return hours > 0
            ? `${hours} hr ${remaining} min`
            : `${minutes} min`;
    };

    // Route statistics and transport cost
    const distanceKm = routeData
        ? Number(routeData.distance || 0) / 1000
        : 0;

    const estimatedTransportCost = Math.round(
        distanceKm * Math.max(0, Number(costPerKm) || 0)
    );

    const totalStops = routeData?.places?.length || 0;

    const totalSegments = routeData
        ? Math.max(0, totalStops + 1)
        : 0;

    const formatPKR = amount => {
        return Number(amount).toLocaleString('en-PK');
    };

    if (mapped.length === 0) {
        return (
            <div className="map-empty">
                Add mapped attractions to plan and display daily routes.
            </div>
        );
    }

    const displayPlaces = routeData?.places || dayPlaces;

    const points = [
        ...(routeData?.startLocation
            ? [{
                ...routeData.startLocation,
                latitude: Number(routeData.startLocation.latitude),
                longitude: Number(routeData.startLocation.longitude),
                markerLabel: 'Start'
            }]
            : []),

        ...displayPlaces,

        ...(routeData?.endLocation
            ? [{
                ...routeData.endLocation,
                latitude: Number(routeData.endLocation.latitude),
                longitude: Number(routeData.endLocation.longitude),
                markerLabel: 'Finish'
            }]
            : [])
    ].filter(point =>
        Number.isFinite(Number(point.latitude)) &&
        Number.isFinite(Number(point.longitude))
    );

    const center = points.length
        ? [points[0].latitude, points[0].longitude]
        : [
            dayPlaces[0].latitude,
            dayPlaces[0].longitude
        ];

    return (
        <div className="itinerary-map-wrapper">

            <div className="route-controls">

                <div className="route-day-select">
                    <label>Travel day</label>

                    <select
                        value={selectedDay}
                        onChange={e =>
                            setSelectedDay(Number(e.target.value))
                        }
                    >
                        {availableDays.map(day => (
                            <option key={day} value={day}>
                                Day {day}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="route-action-buttons">

                    <button
                        type="button"
                        className="route-optimize-button"
                        onClick={optimizeRoute}
                        disabled={optimizing || loadingSaved}
                    >
                        {optimizing
                            ? <RefreshCw size={16} />
                            : <Route size={16} />
                        }

                        {optimizing
                            ? 'Optimizing...'
                            : 'Optimize Route'
                        }
                    </button>

                    <button
                        type="button"
                        className="view-saved-route-button"
                        onClick={loadSavedRoute}
                        disabled={loadingSaved}
                    >
                        <FolderOpen size={16} />

                        {loadingSaved
                            ? 'Loading...'
                            : 'View Saved Route'
                        }
                    </button>

                </div>

            </div>

            <div className="route-endpoint-settings">

                <p>
                    Both endpoints default to your trip's base location.
                    You can change either one independently.
                </p>

                <LocationPicker
                    label="Start point"
                    value={startLocation}
                    destination={destination}
                    onChange={value => {
                        setStartLocation(value);
                        setRouteData(null);
                        setIsSaved(false);
                    }}
                />

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                        setStartLocation(baseLocation);
                        setRouteData(null);
                        setIsSaved(false);
                    }}
                >
                    <RotateCcw size={14} />
                    Use base location
                </button>

                <LocationPicker
                    label="End point"
                    value={endLocation}
                    destination={destination}
                    onChange={value => {
                        setEndLocation(value);
                        setRouteData(null);
                        setIsSaved(false);
                    }}
                />

                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => {
                        setEndLocation(baseLocation);
                        setRouteData(null);
                        setIsSaved(false);
                    }}
                >
                    <RotateCcw size={14} />
                    Use base location
                </button>

            </div>

            {error && (
                <div className="auth-error">
                    {error}
                </div>
            )}

            {loadingSaved && (
                <p className="route-loading-message">
                    Checking for a saved route...
                </p>
            )}

            {routeData && (
                <>
                    <div className="route-status">

                        {isSaved ? (
                            <>
                                <CheckCircle size={17} />
                                Saved route loaded for Day {selectedDay}
                            </>
                        ) : (
                            <>
                                <Route size={17} />
                                New optimized route. Save it to keep it.
                            </>
                        )}

                    </div>

                    <div className="route-results">

                        <div>
                            <Route size={19} />
                            <span>Total driving distance</span>

                            <strong>
                                {formatDistance(routeData.distance)}
                            </strong>
                        </div>

                        <div>
                            <Clock size={19} />
                            <span>Estimated driving time</span>

                            <strong>
                                {formatDuration(routeData.duration)}
                            </strong>
                        </div>

                        <div>
                            <MapPin size={19} />
                            <span>Attraction stops</span>

                            <strong>{totalStops}</strong>
                        </div>

                        <div>
                            <MapPinned size={19} />
                            <span>Route segments</span>

                            <strong>{totalSegments}</strong>
                        </div>

                    </div>

                    <div className="route-cost-estimator">

                        <div className="route-cost-heading">
                            <Wallet size={21} />

                            <div>
                                <h4>Estimated Transport Cost</h4>
                                <p>
                                    Calculate transport expenses using
                                    the optimized route distance.
                                </p>
                            </div>
                        </div>

                        <div className="route-cost-input">
                            <label htmlFor="costPerKm">
                                Transport rate (PKR per km)
                            </label>

                            <input
                                id="costPerKm"
                                type="number"
                                min="0"
                                step="1"
                                value={costPerKm}
                                onChange={e =>
                                    setCostPerKm(e.target.value)
                                }
                            />
                        </div>

                        <div className="route-cost-breakdown">
                            <div>
                                <span>Distance</span>
                                <strong>
                                    {distanceKm.toFixed(2)} km
                                </strong>
                            </div>

                            <div>
                                <span>Rate per km</span>
                                <strong>
                                    PKR {formatPKR(costPerKm)}
                                </strong>
                            </div>

                            <div className="route-cost-total">
                                <span>Estimated total transport cost</span>

                                <strong>
                                    PKR {formatPKR(estimatedTransportCost)}
                                </strong>
                            </div>
                        </div>

                        <p className="route-cost-note">
                            This is an approximate estimate based on
                            your selected rate. Actual fares may vary
                            depending on the transport service,
                            traffic and other charges.
                        </p>

                    </div>

                    {!isSaved && (
                        <div className="save-route-section">

                            <p>
                                Save this route to access it whenever
                                you reopen your trip.
                            </p>

                            <button
                                type="button"
                                className="save-route-button"
                                onClick={saveOptimizedRoute}
                                disabled={saving}
                            >
                                <Save size={17} />

                                {saving
                                    ? 'Saving...'
                                    : 'Save Optimized Route'
                                }
                            </button>

                        </div>
                    )}

                </>
            )}

            <div className="itinerary-map">

                <MapContainer
                    center={center}
                    zoom={12}
                    scrollWheelZoom={true}
                    style={{
                        height: '400px',
                        width: '100%'
                    }}
                >

                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <MapUpdater
                        points={points}
                        geometry={routeData?.geometry}
                    />

                    {routeData?.geometry?.coordinates && (
                        <Polyline
                            positions={routeData.geometry.coordinates.map(
                                ([longitude, latitude]) => [
                                    latitude,
                                    longitude
                                ]
                            )}
                            pathOptions={{
                                color: '#e87543',
                                weight: 5,
                                opacity: 0.85
                            }}
                        />
                    )}

                    {points.map((point, index) => (
                        <Marker
                            key={`${point.id || point._id || point.name}-${index}`}
                            position={[
                                Number(point.latitude),
                                Number(point.longitude)
                            ]}
                        >
                            <Popup>
                                <strong>
                                    {point.markerLabel ||
                                        `${index + 1}. ${point.placeName}`}
                                </strong>

                                <br />

                                {point.name || point.placeName}

                                <br />

                                {point.address}
                            </Popup>
                        </Marker>
                    ))}

                </MapContainer>

            </div>

            {routeData && (
                <div className="optimized-stop-list">

                    <h4>
                        {isSaved
                            ? 'Saved visiting order'
                            : 'Optimized visiting order'
                        }
                    </h4>

                    <div className="optimized-stop">
                        <span className="stop-number">S</span>
                        <MapPin size={17} />

                        <strong>
                            Start: {routeData.startLocation?.name}
                        </strong>
                    </div>

                    {displayPlaces.map((place, index) => (
                        <div
                            className="optimized-stop"
                            key={place.id}
                        >
                            <span className="stop-number">
                                {index + 1}
                            </span>

                            <MapPin size={17} />

                            <strong>{place.placeName}</strong>
                        </div>
                    ))}

                    <div className="optimized-stop">
                        <span className="stop-number">E</span>
                        <MapPin size={17} />

                        <strong>
                            Finish: {routeData.endLocation?.name}
                        </strong>
                    </div>

                </div>
            )}

            <p className="osm-attribution">
                Routing provided by OSRM.
                Map data © OpenStreetMap contributors.
            </p>

        </div>
    );
}

export default ItineraryMap;
