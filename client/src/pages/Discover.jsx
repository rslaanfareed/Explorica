
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    Search,
    MapPin,
    CalendarDays,
    Wallet,
    Sparkles,
    Mountain,
    Waves,
    Trees,
    Landmark,
    Compass,
    ShoppingBag,
    Utensils,
    Sun,
    Snowflake,
    Leaf,
    Clock
} from 'lucide-react';

import './Discover.css';

const interests = [
    { name: 'Snow and mountains', icon: Snowflake },
    { name: 'Nature and greenery', icon: Trees },
    { name: 'Beaches and islands', icon: Waves },
    { name: 'Adventure and hiking', icon: Mountain },
    { name: 'City life and shopping', icon: ShoppingBag },
    { name: 'Historical places', icon: Landmark },
    { name: 'Peaceful and relaxing', icon: Leaf },
    { name: 'Culture and food', icon: Utensils },
    { name: 'Wildlife and forests', icon: Trees },
    { name: 'Deserts and landscapes', icon: Sun }
];

const months = [
    'January', 'February', 'March', 'April',
    'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'
];

const destinations = [
    {
        name: 'Hunza Valley',
        country: 'Pakistan',
        slug: 'hunza-valley',
        image: 'https://images.unsplash.com/photo-1568341964074-341d6257d086?w=1000',
        description: 'A spectacular mountain valley with turquoise lakes, historic forts and peaceful villages.',
        interests: ['Snow and mountains', 'Nature and greenery', 'Adventure and hiking', 'Peaceful and relaxing', 'Culture and food'],
        months: [3, 4, 5, 6, 7, 8, 9, 10],
        budget: 'Budget-friendly',
        duration: [4, 5, 6],
        highlights: ['Attabad Lake', 'Baltit Fort', 'Passu Cones'],
        reason: 'Excellent mountain scenery, lakes and hiking opportunities. Snow is more likely in winter and at higher elevations.'
    },
    {
        name: 'Skardu',
        country: 'Pakistan',
        slug: 'skardu',
        image: 'https://images.unsplash.com/photo-1589553416260-f586c8f1514f?w=1000',
        description: 'A dramatic destination of alpine lakes, high mountains, cold deserts and remote landscapes.',
        interests: ['Snow and mountains', 'Nature and greenery', 'Adventure and hiking', 'Peaceful and relaxing', 'Deserts and landscapes'],
        months: [4, 5, 6, 7, 8, 9, 10],
        budget: 'Budget-friendly',
        duration: [4, 5, 6],
        highlights: ['Shangrila Lake', 'Upper Kachura Lake', 'Katpana Desert'],
        reason: 'Combines mountain scenery, lakes and unusual desert landscapes. Allow extra time for mountain transport.'
    },
    {
        name: 'Islamabad',
        country: 'Pakistan',
        slug: 'islamabad',
        image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1000',
        description: 'A green, organised capital with hiking trails, viewpoints, landmarks and food experiences.',
        interests: ['Nature and greenery', 'Adventure and hiking', 'Historical places', 'Peaceful and relaxing', 'Culture and food', 'City life and shopping'],
        months: [1, 2, 3, 4, 5, 9, 10, 11, 12],
        budget: 'Moderate',
        duration: [2, 3, 4],
        highlights: ['Faisal Mosque', 'Margalla Hills', 'Daman-e-Koh'],
        reason: 'A convenient short break combining nature, hiking, architecture and city experiences.'
    },
    {
        name: 'Murree',
        country: 'Pakistan',
        slug: 'murree',
        image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1000',
        description: 'A hill station with pine forests, cool weather, viewpoints and nearby mountain resorts.',
        interests: ['Snow and mountains', 'Nature and greenery', 'Adventure and hiking', 'Peaceful and relaxing'],
        months: [1, 2, 3, 4, 5, 6, 9, 10, 11, 12],
        budget: 'Moderate',
        duration: [2, 3, 4],
        highlights: ['Mall Road', 'Kashmir Point', 'Patriata'],
        reason: 'A relatively short mountain escape with greenery and winter snowfall possibilities.'
    },
    {
        name: 'Lahore',
        country: 'Pakistan',
        slug: 'lahore',
        image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=1000',
        description: 'A historic cultural centre famous for Mughal architecture, lively markets and outstanding food.',
        interests: ['City life and shopping', 'Historical places', 'Culture and food'],
        months: [1, 2, 3, 10, 11, 12],
        budget: 'Budget-friendly',
        duration: [2, 3, 4],
        highlights: ['Badshahi Mosque', 'Lahore Fort', 'Food Street'],
        reason: 'Ideal for a short cultural trip focused on architecture, markets and local cuisine.'
    },
    {
        name: 'Karachi',
        country: 'Pakistan',
        slug: 'karachi',
        image: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=1000',
        description: 'A lively coastal city with beaches, historical buildings, shopping and diverse food.',
        interests: ['Beaches and islands', 'City life and shopping', 'Historical places', 'Culture and food'],
        months: [1, 2, 3, 10, 11, 12],
        budget: 'Moderate',
        duration: [2, 3, 4],
        highlights: ['Clifton Beach', 'Mohatta Palace', 'Frere Hall'],
        reason: 'A good choice for coastal experiences, history, city exploration and food.'
    },
    {
        name: 'Istanbul',
        country: 'Turkey',
        slug: 'istanbul',
        image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1000',
        description: 'A historic city with magnificent architecture, bazaars, waterfront neighbourhoods and rich food culture.',
        interests: ['City life and shopping', 'Historical places', 'Culture and food', 'Peaceful and relaxing'],
        months: [3, 4, 5, 6, 9, 10, 11],
        budget: 'Moderate',
        duration: [3, 4, 5],
        highlights: ['Hagia Sophia', 'Blue Mosque', 'Grand Bazaar'],
        reason: 'An excellent short international city break with history, shopping and food.'
    },
    {
        name: 'Dubai',
        country: 'United Arab Emirates',
        slug: 'dubai',
        image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1000',
        description: 'A modern city combining beaches, desert experiences, shopping and impressive architecture.',
        interests: ['Beaches and islands', 'City life and shopping', 'Historical places', 'Culture and food', 'Deserts and landscapes'],
        months: [1, 2, 3, 10, 11, 12],
        budget: 'Luxury',
        duration: [3, 4, 5],
        highlights: ['Burj Khalifa', 'Dubai Marina', 'Desert Safari'],
        reason: 'A strong match for beaches, shopping, city attractions and desert experiences, but costs can be higher.'
    },
    {
        name: 'Cappadocia',
        country: 'Turkey',
        slug: 'cappadocia',
        image: 'https://images.unsplash.com/photo-1570939274717-7eda259b50ed?w=1000',
        description: 'A distinctive region of volcanic rock formations, valleys, cave settlements and balloon flights.',
        interests: ['Nature and greenery', 'Adventure and hiking', 'Historical places', 'Peaceful and relaxing', 'Deserts and landscapes'],
        months: [3, 4, 5, 6, 9, 10, 11],
        budget: 'Moderate',
        duration: [2, 3, 4],
        highlights: ['Göreme', 'Uchisar Castle', 'Love Valley'],
        reason: 'An unusual landscape with walking trails, history and memorable scenery.'
    },
    {
        name: 'Paris',
        country: 'France',
        slug: 'paris',
        image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1000',
        description: 'A world-famous city for art, architecture, museums, fashion and cafés.',
        interests: ['City life and shopping', 'Historical places', 'Culture and food'],
        months: [3, 4, 5, 6, 9, 10],
        budget: 'Luxury',
        duration: [3, 4, 5],
        highlights: ['Eiffel Tower', 'Louvre Museum', 'Notre-Dame'],
        reason: 'A strong cultural and historical city break, although accommodation and daily costs can be expensive.'
    },
    {
        name: 'Cape Town',
        country: 'South Africa',
        slug: null,
        image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=1000',
        description: 'A coastal city framed by mountains, beaches, nature reserves and dramatic landscapes.',
        interests: ['Snow and mountains', 'Nature and greenery', 'Beaches and islands', 'Adventure and hiking', 'Historical places', 'Peaceful and relaxing', 'Culture and food', 'Wildlife and forests'],
        months: [1, 2, 3, 4, 10, 11, 12],
        budget: 'Moderate',
        duration: [4, 5, 6],
        highlights: ['Table Mountain', 'Cape Point', 'Boulders Beach'],
        reason: 'One of the broadest combinations of mountain, coast, nature, history and food experiences.'
    },
    {
        name: 'Bali',
        country: 'Indonesia',
        slug: null,
        image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1000',
        description: 'A tropical island destination with beaches, waterfalls, forests, temples and volcanic landscapes.',
        interests: ['Nature and greenery', 'Beaches and islands', 'Adventure and hiking', 'Historical places', 'Peaceful and relaxing', 'Culture and food', 'Wildlife and forests'],
        months: [4, 5, 6, 7, 8, 9, 10],
        budget: 'Moderate',
        duration: [4, 5, 6],
        highlights: ['Ubud', 'Mount Batur', 'Nusa Penida'],
        reason: 'A strong mix of beaches, greenery, hiking, temples and relaxation.'
    },
    {
        name: 'Tbilisi and Kazbegi',
        country: 'Georgia',
        slug: null,
        image: 'https://images.unsplash.com/photo-1565008576549-57569a49371d?w=1000',
        description: 'Combine a historic capital with dramatic Caucasus mountain scenery and traditional food.',
        interests: ['Snow and mountains', 'Nature and greenery', 'Adventure and hiking', 'Historical places', 'Peaceful and relaxing', 'Culture and food'],
        months: [4, 5, 6, 7, 8, 9, 10],
        budget: 'Moderate',
        duration: [4, 5, 6],
        highlights: ['Tbilisi Old Town', 'Gergeti Trinity Church', 'Kazbegi'],
        reason: 'A varied short trip with historic streets, mountain scenery and hiking. Snow depends on season and elevation.'
    },
    {
        name: 'Interlaken',
        country: 'Switzerland',
        slug: null,
        image: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1000',
        description: 'An Alpine destination surrounded by lakes, forests, mountain villages and outdoor activities.',
        interests: ['Snow and mountains', 'Nature and greenery', 'Adventure and hiking', 'Peaceful and relaxing', 'Wildlife and forests'],
        months: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        budget: 'Luxury',
        duration: [3, 4, 5],
        highlights: ['Lake Brienz', 'Jungfrau region', 'Lauterbrunnen'],
        reason: 'A superb mountain and nature destination, but Switzerland is generally expensive.'
    },
    {
        name: 'Marrakech',
        country: 'Morocco',
        slug: null,
        image: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=1000',
        description: 'A colourful historic city with traditional markets, gardens, cuisine and access to desert landscapes.',
        interests: ['City life and shopping', 'Historical places', 'Culture and food', 'Peaceful and relaxing', 'Deserts and landscapes'],
        months: [1, 2, 3, 4, 10, 11, 12],
        budget: 'Moderate',
        duration: [3, 4, 5],
        highlights: ['Medina', 'Jardin Majorelle', 'Atlas Mountains'],
        reason: 'A distinctive combination of historic markets, gardens, local cuisine and nearby desert excursions.'
    }
];

const budgetRank = {
    'Budget-friendly': 1,
    Moderate: 2,
    Luxury: 3
};

function getMonthNumber(month) {
    return months.indexOf(month) + 1;
}

function scoreDestination(destination, preferences) {
    const matched = preferences.interests.filter(interest =>
        destination.interests.includes(interest)
    );

    const interestScore =
        (matched.length / Math.max(preferences.interests.length, 1)) * 65;

    const monthNumber = getMonthNumber(preferences.month);
    const seasonScore = destination.months.includes(monthNumber) ? 15 : 0;

    const durationScore = destination.duration.includes(
        Number(preferences.duration)
    ) ? 10 : 0;

    const selectedBudget = budgetRank[preferences.budget];
    const destinationBudget = budgetRank[destination.budget];

    let budgetScore = 0;

    if (destinationBudget <= selectedBudget) {
        budgetScore = 10;
    } else if (destinationBudget === selectedBudget + 1) {
        budgetScore = 3;
    }

    const regionScore =
        preferences.region === 'Anywhere' ||
        (preferences.region === 'Pakistan' && destination.country === 'Pakistan') ||
        (preferences.region === 'International' && destination.country !== 'Pakistan')
            ? 10
            : 0;

    const score = Math.round(
        interestScore + seasonScore + durationScore + budgetScore + regionScore
    );

    return {
        ...destination,
        score: Math.min(score, 100),
        matched,
        seasonalMatch: destination.months.includes(monthNumber),
        durationMatch: destination.duration.includes(Number(preferences.duration))
    };
}

function Discover() {
    const [selectedInterests, setSelectedInterests] = useState([
        'Snow and mountains',
        'Nature and greenery'
    ]);

    const [region, setRegion] = useState('Anywhere');
    const [budget, setBudget] = useState('Moderate');
    const [duration, setDuration] = useState('5');
    const [month, setMonth] = useState(
        months[new Date().getMonth()]
    );
    const [searched, setSearched] = useState(false);

    const recommendations = useMemo(() => {
        return destinations
            .filter(destination => {
                if (region === 'Pakistan') {
                    return destination.country === 'Pakistan';
                }

                if (region === 'International') {
                    return destination.country !== 'Pakistan';
                }

                return true;
            })
            .map(destination =>
                scoreDestination(destination, {
                    interests: selectedInterests,
                    region,
                    budget,
                    duration,
                    month
                })
            )
            .sort((a, b) => b.score - a.score);
    }, [selectedInterests, region, budget, duration, month]);

    const toggleInterest = interest => {
        setSelectedInterests(current =>
            current.includes(interest)
                ? current.filter(item => item !== interest)
                : [...current, interest]
        );
    };

    const handleSearch = () => {
        setSearched(true);
        document.getElementById('discover-results')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    const topResults = recommendations.slice(0, 6);

    return (
        <div className="discover-page">

            <nav className="discover-navbar">
                <Link to="/" className="discover-brand">
                    <Compass size={25} />
                    explorica<span>.</span>
                </Link>

                <div className="discover-nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/plan-trip">Plan a Trip</Link>
                    <Link to="/dashboard">My Trips</Link>
                </div>
            </nav>

            <header className="discover-hero">
                <div className="discover-hero-content">
                    <Link to="/" className="discover-back">
                        <ArrowLeft size={16} />
                        Back to home
                    </Link>

                    <span className="discover-kicker">
                        <Sparkles size={16} />
                        YOUR PERSONAL TRAVEL FINDER
                    </span>

                    <h1>
                        Don't know where to go?
                        <br />
                        <span>We'll help you discover.</span>
                    </h1>

                    <p>
                        Tell us what you love, when you want to travel
                        and what you want to spend. We'll find destinations
                        that match your kind of adventure.
                    </p>
                </div>
            </header>

            <main className="discover-main">

                <section className="discover-form-card">

                    <div className="discover-form-heading">
                        <div>
                            <span className="discover-step">YOUR PREFERENCES</span>
                            <h2>What does your ideal trip look like?</h2>
                            <p>Select as many interests as you like.</p>
                        </div>

                        <div className="discover-interest-count">
                            {selectedInterests.length} selected
                        </div>
                    </div>

                    <div className="discover-interest-grid">
                        {interests.map(item => {
                            const Icon = item.icon;
                            const active = selectedInterests.includes(item.name);

                            return (
                                <button
                                    type="button"
                                    key={item.name}
                                    className={`discover-interest ${active ? 'active' : ''}`}
                                    onClick={() => toggleInterest(item.name)}
                                >
                                    <Icon size={19} />
                                    <span>{item.name}</span>
                                    <span className="discover-interest-check">
                                        {active ? '✓' : '+'}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="discover-options-grid">

                        <div className="discover-option">
                            <label htmlFor="discover-region">
                                <MapPin size={17} />
                                Where would you like to go?
                            </label>

                            <select
                                id="discover-region"
                                value={region}
                                onChange={event => setRegion(event.target.value)}
                            >
                                <option value="Anywhere">Anywhere in the world</option>
                                <option value="Pakistan">Pakistan only</option>
                                <option value="International">International</option>
                            </select>
                        </div>

                        <div className="discover-option">
                            <label htmlFor="discover-budget">
                                <Wallet size={17} />
                                Your budget
                            </label>

                            <select
                                id="discover-budget"
                                value={budget}
                                onChange={event => setBudget(event.target.value)}
                            >
                                <option value="Budget-friendly">Budget-friendly</option>
                                <option value="Moderate">Moderate</option>
                                <option value="Luxury">Luxury</option>
                            </select>
                        </div>

                        <div className="discover-option">
                            <label htmlFor="discover-duration">
                                <Clock size={17} />
                                Trip duration
                            </label>

                            <select
                                id="discover-duration"
                                value={duration}
                                onChange={event => setDuration(event.target.value)}
                            >
                                <option value="2">1–2 days</option>
                                <option value="3">3–4 days</option>
                                <option value="5">5 days</option>
                                <option value="6">6–7 days</option>
                            </select>
                        </div>

                        <div className="discover-option">
                            <label htmlFor="discover-month">
                                <CalendarDays size={17} />
                                When are you travelling?
                            </label>

                            <select
                                id="discover-month"
                                value={month}
                                onChange={event => setMonth(event.target.value)}
                            >
                                {months.map(item => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                    </div>

                    <button
                        type="button"
                        className="discover-submit"
                        onClick={handleSearch}
                        disabled={selectedInterests.length === 0}
                    >
                        <Search size={19} />
                        Find my destinations
                        <ArrowRight size={18} />
                    </button>

                    {selectedInterests.length === 0 && (
                        <p className="discover-validation">
                            Select at least one interest to continue.
                        </p>
                    )}

                </section>

                <section
                    className="discover-results"
                    id="discover-results"
                >

                    <div className="discover-results-heading">
                        <div>
                            <span className="discover-step">
                                {searched ? 'YOUR MATCHES' : 'DESTINATION IDEAS'}
                            </span>

                            <h2>
                                {searched
                                    ? 'Destinations picked for you.'
                                    : 'Places worth exploring.'}
                            </h2>

                            <p>
                                {searched
                                    ? `Based on your interests, ${month} travel and ${duration}-day trip preference.`
                                    : 'Explore destinations and discover what could be your next adventure.'}
                            </p>
                        </div>

                        <span className="discover-results-count">
                            {recommendations.length} destinations
                        </span>
                    </div>

                    <div className="discover-results-grid">

                        {topResults.map((destination, index) => (
                            <article
                                className="discover-card"
                                key={destination.name}
                            >

                                <div className="discover-card-image">
                                    <img
                                        src={destination.image}
                                        alt={destination.name}
                                        loading="lazy"
                                    />

                                    {index === 0 && (
                                        <span className="discover-best-match">
                                            <Sparkles size={13} />
                                            Best match
                                        </span>
                                    )}

                                    <span className="discover-score">
                                        {destination.score}% match
                                    </span>
                                </div>

                                <div className="discover-card-content">

                                    <div className="discover-card-location">
                                        <MapPin size={14} />
                                        {destination.country}
                                    </div>

                                    <h3>{destination.name}</h3>

                                    <p className="discover-card-description">
                                        {destination.description}
                                    </p>

                                    <div className="discover-reason">
                                        <strong>Why this matches</strong>
                                        <p>{destination.reason}</p>
                                    </div>

                                    <div className="discover-match-tags">
                                        {destination.matched.slice(0, 4).map(item => (
                                            <span key={item}>{item}</span>
                                        ))}
                                    </div>

                                    <div className="discover-card-meta">
                                        <span>
                                            <CalendarDays size={14} />
                                            {destination.seasonalMatch
                                                ? 'Good seasonal fit'
                                                : 'Season may be less suitable'}
                                        </span>

                                        <span>
                                            <Wallet size={14} />
                                            {destination.budget}
                                        </span>
                                    </div>

                                    <div className="discover-card-actions">
                                        {destination.slug ? (
                                            <Link
                                                to={`/destinations/${destination.slug}`}
                                                className="discover-guide-button"
                                            >
                                                Explore destination
                                                <ArrowRight size={16} />
                                            </Link>
                                        ) : (
                                            <a
                                                href={`https://www.google.com/search?q=${encodeURIComponent(destination.name + ' travel guide')}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="discover-guide-button"
                                            >
                                                Explore destination
                                                <ArrowRight size={16} />
                                            </a>
                                        )}
                                    </div>

                                </div>
                            </article>
                        ))}

                    </div>

                    <p className="discover-disclaimer">
                        Recommendations are based on a curated destination catalogue
                        and rule-based matching. Seasonal suitability is indicative,
                        not a live weather or snow forecast. Budget categories are
                        approximate and do not include your international flights,
                        visa or personal spending.
                    </p>

                </section>

            </main>

            <footer className="discover-footer">
                <Link to="/" className="discover-brand">
                    <Compass size={22} />
                    explorica<span>.</span>
                </Link>
                <span>Explore beyond the ordinary.</span>
            </footer>

        </div>
    );
}

export default Discover;
