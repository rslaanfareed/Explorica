
const cache = new Map();
let lastRequestTime = 0;

const searchPlaces = async (req, res) => {
    try {
        const query = req.query.q?.trim();

        if (!query || query.length < 3) {
            return res.status(400).json({
                message: 'Enter at least 3 characters to search.'
            });
        }

        const cacheKey = query.toLowerCase();

        if (cache.has(cacheKey)) {
            return res.status(200).json({
                places: cache.get(cacheKey)
            });
        }

        const now = Date.now();
        const wait = 1100 - (now - lastRequestTime);

        if (wait > 0) {
            await new Promise(resolve => setTimeout(resolve, wait));
        }

        lastRequestTime = Date.now();

        const url = new URL('https://nominatim.openstreetmap.org/search');

        url.searchParams.set('q', query);
        url.searchParams.set('format', 'jsonv2');
        url.searchParams.set('limit', '8');
        url.searchParams.set('addressdetails', '1');

        const response = await fetch(url, {
            headers: {
                'User-Agent': 'ExploricaTripPlanner/1.0 (student project)'
            }
        });

        if (!response.ok) {
            throw new Error('Place search service is unavailable.');
        }

        const data = await response.json();

        const places = data.map(place => ({
            id: `${place.osm_type}-${place.osm_id}`,
            name: place.name || place.display_name.split(',')[0],
            address: place.display_name,
            latitude: Number(place.lat),
            longitude: Number(place.lon),
            category: place.type || 'Attraction'
        }));

        cache.set(cacheKey, places);

        res.status(200).json({ places });

    } catch (error) {
        res.status(500).json({
            message: 'Unable to search for places.',
            error: error.message
        });
    }
};

module.exports = { searchPlaces };
