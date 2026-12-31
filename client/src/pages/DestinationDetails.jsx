
import { useEffect, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';

import {
    ArrowLeft,
    ArrowRight,
    MapPin,
    CalendarDays,
    Wallet,
    Compass,
    Camera,
    Utensils,
    Lightbulb,
    Clock,
    Globe2
} from 'lucide-react';

import destinations from '../data/destinationData';
import destinationImages from '../data/destinationImages';
import DestinationExploreMap from '../components/DestinationExploreMap';

const imageCache = new Map();

async function getWikipediaImage(articleTitle) {
    if (!articleTitle) return null;

    if (imageCache.has(articleTitle)) {
        return imageCache.get(articleTitle);
    }

    try {
        const url =
            `https://en.wikipedia.org/api/rest_v1/page/summary/` +
            encodeURIComponent(articleTitle);

        const response = await fetch(url, {
            headers: {
                Accept: 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Wikipedia returned ${response.status}`);
        }

        const data = await response.json();

        const image =
            data.originalimage?.source ||
            data.thumbnail?.source ||
            null;

        imageCache.set(articleTitle, image);

        return image;

    } catch (error) {
        console.error(`Image retrieval failed for ${articleTitle}:`, error);
        imageCache.set(articleTitle, null);
        return null;
    }
}

function DestinationPhoto({ articleTitle, title, className = '' }) {
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let active = true;

        async function load() {
            setLoading(true);
            setFailed(false);
            setImage(null);

            const result = await getWikipediaImage(articleTitle);

            if (!active) return;

            if (result) {
                setImage(result);
            } else {
                setFailed(true);
            }

            setLoading(false);
        }

        load();

        return () => {
            active = false;
        };
    }, [articleTitle]);

    return (
        <div className={`destination-photo ${className}`}>

            {image && (
                <img
                    src={image}
                    alt={title}
                    loading="lazy"
                    onError={() => {
                        setImage(null);
                        setFailed(true);
                    }}
                />
            )}

            {loading && (
                <div className="destination-photo-placeholder">
                    <Camera size={30} />
                    <strong>{title}</strong>
                    <span>Loading image...</span>
                </div>
            )}

            {failed && !loading && (
                <div className="destination-photo-placeholder">
                    <MapPin size={30} />
                    <strong>{title}</strong>
                    <span>Image currently unavailable</span>
                </div>
            )}

        </div>
    );
}

function DestinationDetails() {
    const { slug } = useParams();

    const destination = destinations[slug];
    const imageConfig = destinationImages[slug];

    if (!destination || !imageConfig) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="destination-page">

            <nav className="destination-navbar">

                <Link to="/" className="logo">
                    <Compass size={26} />
                    <span>
                        explorica<span className="logo-dot">.</span>
                    </span>
                </Link>

                <div className="destination-nav-links">
                    <Link to="/">Home</Link>
                    <a href="#attractions">Attractions</a>
                    <a href="#explore-map">Explore Map</a>
                    <a href="#food">Food & Culture</a>

                    <Link to="/plan-trip" className="nav-button">
                        Plan a Trip <ArrowRight size={16} />
                    </Link>
                </div>

            </nav>

            <section className="destination-hero">

                <DestinationPhoto
                    articleTitle={imageConfig.city}
                    title={destination.name}
                />

                <div className="destination-hero-overlay">

                    <Link to="/" className="destination-back">
                        <ArrowLeft size={16} />
                        All destinations
                    </Link>

                    <div className="destination-hero-content">

                        <span className="destination-eyebrow">
                            <MapPin size={15} />
                            {destination.country}
                        </span>

                        <h1>{destination.name}</h1>

                        <h2>{destination.tagline}</h2>

                        <p>{destination.description}</p>

                        <a href="#attractions" className="primary-button">
                            Explore the city
                            <ArrowRight size={17} />
                        </a>

                    </div>

                </div>

            </section>

            <main className="destination-content">

                <section className="destination-facts">

                    <div className="destination-fact">
                        <CalendarDays size={22} />
                        <div>
                            <span>Recommended stay</span>
                            <strong>{destination.stay}</strong>
                        </div>
                    </div>

                    <div className="destination-fact">
                        <Clock size={22} />
                        <div>
                            <span>Best time to visit</span>
                            <strong>{destination.bestTime}</strong>
                        </div>
                    </div>

                    <div className="destination-fact">
                        <Compass size={22} />
                        <div>
                            <span>Known for</span>
                            <strong>{destination.knownFor}</strong>
                        </div>
                    </div>

                    <div className="destination-fact">
                        <Wallet size={22} />
                        <div>
                            <span>Currency</span>
                            <strong>{destination.currency}</strong>
                        </div>
                    </div>

                </section>

                <section className="destination-intro">

                    <div>
                        <span className="section-tag">
                            DISCOVER {destination.name.toUpperCase()}
                        </span>

                        <h2>Get to know this destination.</h2>
                    </div>

                    <p>{destination.description}</p>

                </section>

                <section className="destination-section" id="attractions">

                    <div className="destination-section-heading">

                        <div>
                            <span className="section-tag">MUST-SEE PLACES</span>
                            <h2>Popular attractions.</h2>

                            <p>
                                Places that make {destination.name} worth exploring.
                            </p>
                        </div>

                        <Camera size={32} />

                    </div>

                    <div className="destination-attraction-grid">

                        {destination.attractions.map((place, index) => {

                            const articleTitle =
                                imageConfig.attractions[place.name];

                            return (
                                <article
                                    className="attraction-card"
                                    key={place.name}
                                >

                                    <div className="attraction-image">

                                        <DestinationPhoto
                                            articleTitle={articleTitle}
                                            title={place.name}
                                        />

                                        <span>{place.category}</span>

                                    </div>

                                    <div className="attraction-info">

                                        <span className="attraction-number">
                                            PLACE {String(index + 1).padStart(2, '0')}
                                        </span>

                                        <h3>{place.name}</h3>

                                        <p>{place.description}</p>

                                    </div>

                                </article>
                            );
                        })}

                    </div>

                </section>

                {/* INTERACTIVE DESTINATION MAP */}
                <DestinationExploreMap
                    destination={destination}
                    destinationSlug={slug}
                />

                <section className="destination-section hidden-gems-section">

                    <div className="destination-section-heading">

                        <div>
                            <span className="section-tag">
                                GO BEYOND THE USUAL
                            </span>

                            <h2>Hidden gems.</h2>

                            <p>
                                Discover more than the typical tourist attractions.
                            </p>
                        </div>

                        <Globe2 size={32} />

                    </div>

                    <div className="hidden-gems-grid">

                        {destination.hiddenGems.map((place, index) => (
                            <div className="hidden-gem" key={place}>
                                <span>
                                    {String(index + 1).padStart(2, '0')}
                                </span>

                                <MapPin size={17} />

                                <strong>{place}</strong>
                            </div>
                        ))}

                    </div>

                </section>

                <section className="destination-section" id="food">

                    <div className="destination-section-heading">

                        <div>
                            <span className="section-tag">
                                TASTE THE DESTINATION
                            </span>

                            <h2>Food and local experiences.</h2>

                            <p>Some local flavours worth discovering.</p>
                        </div>

                        <Utensils size={32} />

                    </div>

                    <div className="destination-food-grid">

                        {destination.foods.map(food => (
                            <div className="destination-food" key={food}>
                                <Utensils size={18} />
                                <strong>{food}</strong>
                            </div>
                        ))}

                    </div>

                </section>

                <section className="destination-section travel-tips-section">

                    <div className="destination-section-heading">

                        <div>
                            <span className="section-tag">BE PREPARED</span>

                            <h2>Travel tips.</h2>

                            <p>
                                A few things to keep in mind before visiting.
                            </p>
                        </div>

                        <Lightbulb size={32} />

                    </div>

                    <div className="travel-tips-list">

                        {destination.tips.map((tip, index) => (
                            <div className="travel-tip" key={tip}>
                                <span>{index + 1}</span>
                                <p>{tip}</p>
                            </div>
                        ))}

                    </div>

                </section>

                <section className="destination-cta">

                    <div>
                        <span>YOUR NEXT ADVENTURE</span>

                        <h2>
                            Ready to explore {destination.name}?
                        </h2>

                        <p>
                            Start planning your visit, choose your dates
                            and create an itinerary around the places you love.
                        </p>
                    </div>

                    <Link
                        to={`/plan-trip?destination=${encodeURIComponent(destination.name)}`}
                        className="destination-cta-button"
                    >
                        Plan a trip to {destination.name}
                        <ArrowRight size={18} />
                    </Link>

                </section>

            </main>

            <footer className="footer">

                <Link to="/" className="logo">
                    <Compass size={23} />
                    explorica.
                </Link>

                <p>Explore beyond the ordinary.</p>

                <span>© 2026 Explorica</span>

            </footer>

        </div>
    );
}

export default DestinationDetails;
