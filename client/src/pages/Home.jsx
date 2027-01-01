
import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
    ArrowRight,
    MapPin,
    Compass,
    Menu,
    X,
    Globe2,
    Sparkles
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';


const destinations = [
    {
        name: 'Islamabad',
        slug: 'islamabad',
        country: 'Pakistan',
        description: 'Explore Faisal Mosque, Margalla Hills and scenic viewpoints.',
        image: 'https://upload.wikimedia.org/wikipedia/commons/6/66/Islamabad_-_Faisal_Mosque.jpg'
    },
    {
        name: 'Lahore',
        slug: 'lahore',
        country: 'Pakistan',
        description: 'Discover Badshahi Mosque, Lahore Fort and the food streets.',
        image: 'https://upload.wikimedia.org/wikipedia/commons/d/dc/BADSHAHI_MOSQUE_LAHORE.jpg'
    },
    {
        name: 'Karachi',
        slug: 'karachi',
        country: 'Pakistan',
        description: 'Enjoy Clifton Beach, historical landmarks and vibrant city life.',
        image: 'https://upload.wikimedia.org/wikipedia/commons/9/9e/CliftonBeach.jpg'
    },
    {
        name: 'Hunza Valley',
        slug: 'hunza-valley',
        country: 'Pakistan',
        description: 'Experience mountain landscapes, Attabad Lake and historic forts.',
        image: 'https://visitgilgitbaltistan.gov.pk/storage/images/foVZ3OKieqDS6UgdfK2aSS92L1lxcD-metaQXR0YWJhZCBMYWtlLmpwZw%3D%3D-.jpg'
    },
    {
        name: 'Skardu',
        slug: 'skardu',
        country: 'Pakistan',
        description: 'Explore Shangrila Lake, Deosai Plains and breathtaking mountains.',
        image: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Shangrila_Lake_-_Skardu.jpg'
    },
    {
        name: 'Murree',
        slug: 'murree',
        country: 'Pakistan',
        description: 'Enjoy cool weather, green hills and beautiful mountain views.',
        image: 'https://upload.wikimedia.org/wikipedia/commons/2/24/Murree%2Cpakistan.jpg'
    },
    {
        name: 'Istanbul',
        slug: 'istanbul',
        country: 'Turkey',
        description: 'Discover Hagia Sophia, the Blue Mosque and Bosphorus.',
        image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=900'
    },
    {
        name: 'Dubai',
        slug: 'dubai',
        country: 'United Arab Emirates',
        description: 'Visit Burj Khalifa, Palm Jumeirah and the desert.',
        image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900'
    },
    {
        name: 'Cappadocia',
        slug: 'cappadocia',
        country: 'Turkey',
        description: 'Experience fairy chimneys and unforgettable hot air balloon rides.',
        image: 'https://upload.wikimedia.org/wikipedia/commons/7/71/Peri-Bacalar%C4%B1-Resimleri.jpg'
    },
    {
        name: 'Paris',
        slug: 'paris',
        country: 'France',
        description: 'Explore the Eiffel Tower, museums and beautiful streets.',
        image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=900'
    },
    {
        name: 'London',
        slug: 'london',
        country: 'United Kingdom',
        description: 'Discover Big Ben, Tower Bridge and historic neighbourhoods.',
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=900'
    },
    {
        name: 'Kuala Lumpur',
        slug: 'kuala-lumpur',
        country: 'Malaysia',
        description: 'Visit the Petronas Towers, Batu Caves and vibrant markets.',
        image: 'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=900'
    }
];


function Home() {
    const { user, logout, loading } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);

    const tripLink = user ? '/plan-trip' : '/register';

    const closeMenu = () => setMenuOpen(false);

    const handleLogout = () => {
        closeMenu();
        logout();
    };

    const handleImageError = (event) => {
        event.currentTarget.style.display = 'none';
    };

    return (
        <div className="home">

            {/* Navigation */}
            <nav className="navbar" aria-label="Main navigation">

                <Link to="/" className="logo" onClick={closeMenu}>
                    <Compass size={27} />
                    <span>
                        explorica<span className="logo-dot">.</span>
                    </span>
                </Link>

                <div className="nav-links">
                    <Link to="/">Home</Link>

                    <a href="#destinations">Explore</a>

                    <Link to="/discover">
                        Discover Places
                    </Link>

                    <Link to={tripLink}>Plan a Trip</Link>

                    {user && (
                        <Link to="/dashboard">My Trips</Link>
                    )}

                    <a href="#about">About</a>
                </div>

                <div className="nav-actions">
                    {!loading && (
                        user ? (
                            <>
                                <Link to="/dashboard" className="nav-user">
                                    <span className="user-avatar">
                                        {user.name?.charAt(0).toUpperCase()}
                                    </span>
                                    <span>{user.name}</span>
                                </Link>

                                <button
                                    className="nav-button"
                                    onClick={handleLogout}
                                    type="button"
                                >
                                    Logout <ArrowRight size={16} />
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="login-link">
                                    Log in
                                </Link>

                                <Link to="/register" className="nav-button">
                                    Get started <ArrowRight size={16} />
                                </Link>
                            </>
                        )
                    )}
                </div>

                <button
                    className="mobile-menu"
                    type="button"
                    aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                    aria-expanded={menuOpen}
                    aria-controls="home-navigation-menu"
                    onClick={() => setMenuOpen(previous => !previous)}
                >
                    {menuOpen ? <X size={27} /> : <Menu size={27} />}
                </button>

                {menuOpen && (
                    <div className="nav-dropdown" id="home-navigation-menu">

                        <Link to="/" onClick={closeMenu}>
                            Home
                        </Link>

                        <a href="#destinations" onClick={closeMenu}>
                            Explore destinations
                        </a>

                        <Link to="/discover" onClick={closeMenu}>
                            Discover Places
                        </Link>

                        <Link to={tripLink} onClick={closeMenu}>
                            Plan a Trip
                        </Link>

                        {user && (
                            <Link to="/dashboard" onClick={closeMenu}>
                                My Trips
                            </Link>
                        )}

                        <a href="#about" onClick={closeMenu}>
                            About
                        </a>

                        {!loading && (
                            user ? (
                                <button
                                    className="nav-dropdown-button"
                                    type="button"
                                    onClick={handleLogout}
                                >
                                    Logout <ArrowRight size={16} />
                                </button>
                            ) : (
                                <>
                                    <Link to="/login" onClick={closeMenu}>
                                        Log in
                                    </Link>

                                    <Link
                                        to="/register"
                                        className="nav-dropdown-primary"
                                        onClick={closeMenu}
                                    >
                                        Get started <ArrowRight size={16} />
                                    </Link>
                                </>
                            )
                        )}

                    </div>
                )}

            </nav>

            <main>

                {/* Hero Section */}
                <section className="hero">

                    <div className="hero-content">

                        <div className="eyebrow">
                            <Globe2 size={16} />
                            YOUR NEXT ADVENTURE STARTS HERE
                        </div>

                        <h1>
                            Discover places.
                            <br />
                            <span>Create memories.</span>
                        </h1>

                        <p>
                            Explore incredible destinations, discover hidden gems
                            and build travel experiences that fit your interests
                            and budget.
                        </p>

                        <div className="hero-actions">

                            <a href="#destinations" className="primary-button">
                                Explore destinations <ArrowRight size={18} />
                            </a>

                            <Link to={tripLink} className="secondary-button">
                                Plan my trip
                            </Link>

                        </div>

                        <div className="hero-note">
                            <MapPin size={16} />
                            Your journey, your way.
                        </div>

                    </div>

                    <div className="hero-image">

                        <img
                            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200"
                            alt="Beautiful mountain lake surrounded by mountains"
                            onError={handleImageError}
                        />

                        <div className="image-label">
                            <span>EXPLORE THE WORLD</span>
                            <strong>Find your somewhere.</strong>
                        </div>

                    </div>

                </section>

                {/* Discover Places Section */}
                <section className="about-section" id="discover">

                    <div>
                        <span className="section-tag">
                            NOT SURE WHERE TO GO?
                        </span>

                        <h2>Find a destination that matches your interests.</h2>

                        <p>
                            Tell Explorica what you enjoy, choose your travel
                            month and budget, and discover destinations that
                            suit your travel preferences.
                        </p>
                    </div>

                    <Link to="/discover" className="primary-button">
                        <Sparkles size={18} />
                        Discover my destination
                        <ArrowRight size={18} />
                    </Link>

                </section>

                {/* Destinations */}
                <section className="destinations" id="destinations">

                    <div className="section-heading">

                        <div>
                            <span className="section-tag">GET INSPIRED</span>
                            <h2>Places worth exploring.</h2>
                            <p>
                                Discover destinations for your next adventure.
                            </p>
                        </div>

                        <Link to="/discover" className="view-all">
                            Find my destination <ArrowRight size={17} />
                        </Link>

                    </div>

                    <div className="destination-grid">

                        {destinations.map(destination => (
                            <article
                                className="destination-card"
                                key={destination.slug}
                            >

                                <Link
                                    to={`/destinations/${destination.slug}`}
                                    className="destination-card-image-link"
                                    aria-label={`Explore ${destination.name}`}
                                >
                                    <div className="destination-image">

                                        <img
                                            src={destination.image}
                                            alt={`${destination.name}, ${destination.country}`}
                                            loading="lazy"
                                            onError={handleImageError}
                                        />

                                        <span className="destination-country">
                                            {destination.country}
                                        </span>

                                    </div>
                                </Link>

                                <div className="destination-info">

                                    <h3>
                                        <Link to={`/destinations/${destination.slug}`}>
                                            {destination.name}
                                        </Link>
                                    </h3>

                                    <p>{destination.description}</p>

                                    <Link to={`/destinations/${destination.slug}`}>
                                        Explore destination
                                        <ArrowRight size={15} />
                                    </Link>

                                </div>

                            </article>
                        ))}

                    </div>

                </section>

                {/* About */}
                <section className="about-section" id="about">

                    <div>
                        <span className="section-tag">TRAVEL SMARTER</span>

                        <h2>Your trip should be as unique as you are.</h2>

                        <p>
                            From choosing destinations to managing your budget,
                            Explorica helps you bring your ideal journey together.
                        </p>
                    </div>

                    <Link to={tripLink} className="primary-button">
                        Start planning <ArrowRight size={18} />
                    </Link>

                </section>

            </main>

            {/* Footer */}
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

export default Home;
