
const commons = (filename) =>
    `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}`;

const placeholder = (label) =>
    `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="900" height="600">
            <rect width="100%" height="100%" fill="#e9e7e0"/>
            <text x="50%" y="48%" text-anchor="middle"
                font-family="Arial" font-size="30" fill="#172b3a">
                ${label}
            </text>
            <text x="50%" y="56%" text-anchor="middle"
                font-family="Arial" font-size="17" fill="#7b8589">
                Photograph coming soon
            </text>
        </svg>
    `)}`;

const destinations = {
    islamabad: {
        name: 'Islamabad',
        country: 'Pakistan',
        tagline: 'Where nature meets modern city life.',
        description: 'Pakistan’s capital is known for its greenery, peaceful atmosphere, modern architecture and beautiful views of the Margalla Hills.',
        image: commons('Faisal Mosque, Islamabad, Pakistan.jpg'),
        stay: '2–3 days',
        bestTime: 'October to April',
        knownFor: 'Nature, architecture and viewpoints',
        currency: 'PKR',
        attractions: [
            {
                name: 'Faisal Mosque',
                category: 'Landmark',
                description: 'One of Pakistan’s most iconic mosques, set against the Margalla Hills.',
                image: commons('Faisal Mosque, Islamabad, Pakistan.jpg')
            },
            {
                name: 'Daman-e-Koh',
                category: 'Viewpoint',
                description: 'A hilltop viewpoint offering panoramic views of Islamabad.',
                image: commons('Daman e koh.jpg')
            },
            {
                name: 'Pakistan Monument',
                category: 'Culture',
                description: 'A national monument representing the unity and diversity of Pakistan.',
                image: commons('PAKISTAN MONUMENT.jpg')
            },
            {
                name: 'Rawal Lake',
                category: 'Nature',
                description: 'A reservoir surrounded by green hills, with boating and picnic areas.',
                image: commons('Rawal Lake-Islamabad.jpg')
            }
        ],
        hiddenGems: ['Saidpur Village', 'Shah Allah Ditta Caves', 'Trail 5', 'Japanese Park'],
        foods: ['Chapli Kebab', 'Pakistani Karahi', 'Afghani Pulao', 'Traditional BBQ'],
        tips: ['Carry comfortable shoes for hiking.', 'Visit viewpoints before sunset.', 'Keep hiking trails clean.']
    },

    lahore: {
        name: 'Lahore',
        country: 'Pakistan',
        tagline: 'A city where every street tells a story.',
        description: 'Lahore is Pakistan’s cultural heart, famous for Mughal architecture, historic streets, lively markets and some of the country’s best food.',
        image: commons('Badshahi Mosque in Lahore panoramic view.jpg'),
        stay: '3–4 days',
        bestTime: 'October to March',
        knownFor: 'History, culture and food',
        currency: 'PKR',
        attractions: [
            {
                name: 'Badshahi Mosque',
                category: 'Landmark',
                description: 'A magnificent Mughal-era mosque and one of Lahore’s most recognizable landmarks.',
                image: commons('Badshahi Mosque in Lahore panoramic view.jpg')
            },
            {
                name: 'Lahore Fort',
                category: 'History',
                description: 'A historic royal complex featuring impressive Mughal architecture.',
                image: commons('Beautiful Lahore Fort.jpg')
            },
            {
                name: 'Shalimar Gardens',
                category: 'Nature',
                description: 'Historic Mughal gardens featuring terraces, fountains and landscaped spaces.',
                image: placeholder('Shalimar Gardens')
            },
            {
                name: 'Fort Road Food Street',
                category: 'Food',
                description: 'A lively food street with views of historic Lahore landmarks.',
                image: commons('FOOD STREET LAHORE FORT.jpg')
            }
        ],
        hiddenGems: ['Wazir Khan Mosque', 'Delhi Gate', 'Lahore Museum', 'Tomb of Jahangir'],
        foods: ['Lahori Chargha', 'Nihari', 'Paye', 'Haleem', 'Falooda'],
        tips: ['Explore the Walled City with a local guide.', 'Keep time for Lahore’s food streets.', 'Visit historic sites earlier in the day.']
    },

    karachi: {
        name: 'Karachi',
        country: 'Pakistan',
        tagline: 'A city full of energy, coastline and culture.',
        description: 'Karachi is Pakistan’s largest city, combining a lively coastal atmosphere with historic buildings, busy markets, diverse communities and a celebrated food scene.',
        image: commons('Sea View Clifton, Karachi.jpg'),
        stay: '3–4 days',
        bestTime: 'November to February',
        knownFor: 'Beaches, food and city life',
        currency: 'PKR',
        attractions: [
            {
                name: 'Clifton Beach',
                category: 'Nature',
                description: 'A popular coastline where visitors enjoy sea views and evening walks.',
                image: commons('Clifton Beach Karachi.jpg')
            },
            {
                name: 'Mazar-e-Quaid',
                category: 'History',
                description: 'The mausoleum of Pakistan’s founder, Muhammad Ali Jinnah.',
                image: commons('Mazar e Quaid - Karachi.jpg')
            },
            {
                name: 'Mohatta Palace',
                category: 'Culture',
                description: 'A striking historic palace that hosts cultural exhibitions and events.',
                image: commons('Mohatta Palace.jpg')
            },
            {
                name: 'Frere Hall',
                category: 'History',
                description: 'A beautiful colonial-era building surrounded by gardens.',
                image: placeholder('Frere Hall')
            }
        ],
        hiddenGems: ['Empress Market', 'Tooba Mosque', 'TDF Ghar', 'Manora Island'],
        foods: ['Bun Kebab', 'Biryani', 'Katakat', 'Nihari', 'Seafood'],
        tips: ['Plan beach visits around weather and tides.', 'Allow extra travel time for city traffic.', 'Check local conditions before visiting beaches.']
    },

    'hunza-valley': {
        name: 'Hunza Valley',
        country: 'Pakistan',
        tagline: 'A world of mountains, lakes and unforgettable views.',
        description: 'Located in Gilgit-Baltistan, Hunza is celebrated for dramatic mountain scenery, turquoise lakes, historic forts and welcoming communities.',
        image: commons("Hunza Valley, view from Eagle's Nest.jpg"),
        stay: '4–6 days',
        bestTime: 'April to October',
        knownFor: 'Mountains, lakes and culture',
        currency: 'PKR',
        attractions: [
            {
                name: 'Attabad Lake',
                category: 'Nature',
                description: 'A striking turquoise lake formed following a major landslide in 2010.',
                image: commons('Attabaad Lake, Hunza Valley.jpg')
            },
            {
                name: 'Baltit Fort',
                category: 'History',
                description: 'A historic fort overlooking Karimabad and the Hunza Valley.',
                image: commons('Baltit Fort Hunza Valley, Gilgit Baltistan.jpg')
            },
            {
                name: 'Passu Cones',
                category: 'Viewpoint',
                description: 'Distinctive pointed mountain peaks forming one of the region’s famous landscapes.',
                image: placeholder('Passu Cones')
            },
            {
                name: 'Eagle’s Nest',
                category: 'Viewpoint',
                description: 'A popular viewpoint for wide mountain panoramas and sunset views.',
                image: commons("Hunza Valley, view from Eagle's Nest.jpg")
            }
        ],
        hiddenGems: ['Gulmit Old House', 'Borith Lake', 'Ganish Village', 'Hussaini Suspension Bridge'],
        foods: ['Chapshuro', 'Mamtu', 'Dowdo', 'Diram Phitti', 'Apricot products'],
        tips: ['Mountain weather can change quickly.', 'Carry warm clothing even in summer.', 'Check road conditions before travelling.', 'Respect local traditions.']
    },

    skardu: {
        name: 'Skardu',
        country: 'Pakistan',
        tagline: 'Gateway to some of the world’s greatest mountains.',
        description: 'Skardu offers dramatic mountain scenery, cold deserts, alpine lakes and access to some of the most spectacular landscapes in Gilgit-Baltistan.',
        image: commons('Shangrila Lake - Skardu.jpg'),
        stay: '4–6 days',
        bestTime: 'May to October',
        knownFor: 'Lakes, mountains and adventure',
        currency: 'PKR',
        attractions: [
            {
                name: 'Shangrila Lake',
                category: 'Nature',
                description: 'A picturesque lake surrounded by mountain scenery.',
                image: commons('Shangrila Lake - Skardu.jpg')
            },
            {
                name: 'Upper Kachura Lake',
                category: 'Nature',
                description: 'A beautiful alpine lake known for its clear water and mountain setting.',
                image: commons('Upper Kachura Lake, Skardu in Autumn.jpg')
            },
            {
                name: 'Katpana Cold Desert',
                category: 'Adventure',
                description: 'A remarkable high-altitude desert landscape with sand dunes and mountains.',
                image: commons('Cold Desert, Skardu.JPG')
            },
            {
                name: 'Deosai National Park',
                category: 'Nature',
                description: 'A vast high-altitude plateau famous for wildflowers and open landscapes.',
                image: placeholder('Deosai National Park')
            }
        ],
        hiddenGems: ['Manthokha Waterfall', 'Shigar Fort', 'Blind Lake', 'Satpara Lake'],
        foods: ['Mamtu', 'Balay', 'Local trout', 'Apricot dishes'],
        tips: ['Check seasonal road accessibility.', 'Carry warm clothes.', 'Allow extra time for mountain journeys.']
    },

    murree: {
        name: 'Murree',
        country: 'Pakistan',
        tagline: 'A refreshing escape into the hills.',
        description: 'Murree is a popular hill station known for pine-covered hills, cool weather, mountain views and nearby scenic destinations.',
        image: commons('KashmirPoint,patriata,murree.jpg'),
        stay: '2–3 days',
        bestTime: 'April to June and September to November',
        knownFor: 'Hill scenery and cool weather',
        currency: 'PKR',
        attractions: [
            {
                name: 'Mall Road',
                category: 'Shopping',
                description: 'The lively centre of Murree with shops, cafés and local activity.',
                image: placeholder('Mall Road Murree')
            },
            {
                name: 'Pindi Point',
                category: 'Viewpoint',
                description: 'A scenic viewpoint offering views across the surrounding hills.',
                image: placeholder('Pindi Point')
            },
            {
                name: 'Kashmir Point',
                category: 'Viewpoint',
                description: 'A peaceful viewpoint known for beautiful mountain panoramas.',
                image: commons('KashmirPoint,patriata,murree.jpg')
            },
            {
                name: 'Patriata',
                category: 'Adventure',
                description: 'A nearby hill destination known for its chairlift and cable car.',
                image: placeholder('Patriata')
            }
        ],
        hiddenGems: ['Bansra Gali', 'Bhurban', 'Ayubia National Park', 'Dunga Gali'],
        foods: ['Pakistani BBQ', 'Kashmiri chai', 'Pakoras', 'Traditional trout'],
        tips: ['Expect traffic during holidays.', 'Check weather before mountain travel.', 'Keep warm clothing handy.']
    },

    istanbul: {
        name: 'Istanbul',
        country: 'Turkey',
        tagline: 'Where two continents and centuries of history meet.',
        description: 'Istanbul brings together historic empires, remarkable mosques, lively bazaars, waterfront neighbourhoods and a rich food culture.',
        image: commons('Istanbul panorama (16293921746).jpg'),
        stay: '4–5 days',
        bestTime: 'April to May and September to October',
        knownFor: 'History, architecture and food',
        currency: 'Turkish Lira',
        attractions: [
            {
                name: 'Hagia Sophia',
                category: 'History',
                description: 'An extraordinary historic monument with a remarkable architectural story.',
                image: commons('Hagia Sophia Mosque.jpg')
            },
            {
                name: 'Blue Mosque',
                category: 'Landmark',
                description: 'A famous Ottoman mosque known for its elegant domes and tilework.',
                image: commons('Topkapi Palace Hagia Sophia Blue Mosque.jpg')
            },
            {
                name: 'Topkapi Palace',
                category: 'History',
                description: 'The former palace complex of Ottoman sultans.',
                image: commons('Topkapi Palace Hagia Sophia Blue Mosque.jpg')
            },
            {
                name: 'Grand Bazaar',
                category: 'Shopping',
                description: 'One of the world’s best-known historic covered markets.',
                image: placeholder('Grand Bazaar')
            }
        ],
        hiddenGems: ['Balat', 'Pierre Loti Hill', 'Kadikoy Market', 'Kuzguncuk'],
        foods: ['Simit', 'Kebabs', 'Baklava', 'Menemen', 'Turkish tea'],
        tips: ['Use public transport and ferries.', 'Wear suitable clothing when visiting mosques.', 'Check museum opening days.']
    },

    dubai: {
        name: 'Dubai',
        country: 'United Arab Emirates',
        tagline: 'A city of bold architecture and desert adventures.',
        description: 'Dubai combines futuristic skyscrapers, luxury shopping, traditional neighbourhoods, beaches and desert experiences.',
        image: placeholder('Dubai'),
        stay: '3–5 days',
        bestTime: 'November to March',
        knownFor: 'Architecture, shopping and desert experiences',
        currency: 'UAE Dirham',
        attractions: [
            {
                name: 'Burj Khalifa',
                category: 'Landmark',
                description: 'The world-famous skyscraper with observation decks and panoramic views.',
                image: placeholder('Burj Khalifa')
            },
            {
                name: 'Dubai Marina',
                category: 'Waterfront',
                description: 'A modern waterfront district filled with restaurants and impressive towers.',
                image: placeholder('Dubai Marina')
            },
            {
                name: 'Palm Jumeirah',
                category: 'Landmark',
                description: 'An iconic artificial island with resorts and waterfront attractions.',
                image: placeholder('Palm Jumeirah')
            },
            {
                name: 'Al Fahidi Historical Neighbourhood',
                category: 'Culture',
                description: 'A historic district offering a glimpse into old Dubai.',
                image: placeholder('Al Fahidi')
            }
        ],
        hiddenGems: ['Alserkal Avenue', 'Ras Al Khor Wildlife Sanctuary', 'Hatta', 'Al Seef'],
        foods: ['Shawarma', 'Machboos', 'Luqaimat', 'Manakish', 'Arabic coffee'],
        tips: ['Book popular attractions in advance.', 'Dress appropriately in public spaces.', 'Use the Metro where convenient.']
    },

    cappadocia: {
        name: 'Cappadocia',
        country: 'Turkey',
        tagline: 'A surreal landscape shaped by nature and history.',
        description: 'Cappadocia is known for its unusual rock formations, cave dwellings, underground cities and famous hot-air balloon experiences.',
        image: commons('Goreme Valley.jpg'),
        stay: '2–3 days',
        bestTime: 'April to June and September to October',
        knownFor: 'Hot-air balloons and rock landscapes',
        currency: 'Turkish Lira',
        attractions: [
            {
                name: 'Goreme Open-Air Museum',
                category: 'History',
                description: 'A remarkable collection of historic rock-cut churches and frescoes.',
                image: commons('Goreme Valley.jpg')
            },
            {
                name: 'Uchisar Castle',
                category: 'Viewpoint',
                description: 'A rock-carved fortress with sweeping views of the region.',
                image: commons('Nature of Cappadocia.jpg')
            },
            {
                name: 'Love Valley',
                category: 'Nature',
                description: 'A distinctive valley famous for unusual fairy-chimney formations.',
                image: commons('Nature of Cappadocia.jpg')
            },
            {
                name: 'Kaymakli Underground City',
                category: 'History',
                description: 'An extensive underground settlement carved into volcanic rock.',
                image: placeholder('Kaymakli Underground City')
            }
        ],
        hiddenGems: ['Ihlara Valley', 'Cavusin Village', 'Pigeon Valley', 'Mustafapasa'],
        foods: ['Testi Kebab', 'Manti', 'Gozleme', 'Turkish delight'],
        tips: ['Balloon flights depend on weather.', 'Book flights through licensed operators.', 'Wear comfortable shoes for valleys.']
    },

    paris: {
        name: 'Paris',
        country: 'France',
        tagline: 'Art, architecture and unforgettable city streets.',
        description: 'Paris is famous for its museums, historic neighbourhoods, grand boulevards, cafés, fashion and world-renowned landmarks.',
        image: placeholder('Paris'),
        stay: '4–5 days',
        bestTime: 'April to June and September to October',
        knownFor: 'Art, architecture and culture',
        currency: 'Euro',
        attractions: [
            {
                name: 'Eiffel Tower',
                category: 'Landmark',
                description: 'The iconic iron tower and one of the most recognizable structures in the world.',
                image: placeholder('Eiffel Tower')
            },
            {
                name: 'Louvre Museum',
                category: 'Museum',
                description: 'A world-famous museum housing an extensive art collection.',
                image: placeholder('Louvre Museum')
            },
            {
                name: 'Notre-Dame Cathedral',
                category: 'History',
                description: 'A celebrated Gothic cathedral on the Île de la Cité.',
                image: placeholder('Notre-Dame Cathedral')
            },
            {
                name: 'Montmartre',
                category: 'Culture',
                description: 'A historic hilltop neighbourhood known for art, cafés and city views.',
                image: placeholder('Montmartre')
            }
        ],
        hiddenGems: ['Canal Saint-Martin', 'Rue Cremieux', 'Promenade Plantee', 'Covered passages'],
        foods: ['Croissants', 'Crêpes', 'French onion soup', 'Macarons', 'Baguettes'],
        tips: ['Use the Metro for city travel.', 'Book major museums in advance.', 'Watch belongings in crowded tourist areas.']
    },

    london: {
        name: 'London',
        country: 'United Kingdom',
        tagline: 'A historic capital with something around every corner.',
        description: 'London offers royal landmarks, world-class museums, diverse neighbourhoods, theatres, markets and a vibrant international food scene.',
        image: placeholder('London'),
        stay: '4–5 days',
        bestTime: 'May to September',
        knownFor: 'History, museums and theatre',
        currency: 'Pound Sterling',
        attractions: [
            {
                name: 'Big Ben and Parliament',
                category: 'Landmark',
                description: 'The famous clock tower and historic Houses of Parliament.',
                image: placeholder('Big Ben')
            },
            {
                name: 'Tower Bridge',
                category: 'Landmark',
                description: 'A celebrated Thames crossing with distinctive Victorian architecture.',
                image: placeholder('Tower Bridge')
            },
            {
                name: 'British Museum',
                category: 'Museum',
                description: 'A major museum with collections from cultures around the world.',
                image: placeholder('British Museum')
            },
            {
                name: 'Buckingham Palace',
                category: 'History',
                description: 'The official London residence of the British monarch.',
                image: placeholder('Buckingham Palace')
            }
        ],
        hiddenGems: ['Little Venice', 'Leadenhall Market', 'Hampstead Heath', 'Neal’s Yard'],
        foods: ['Fish and chips', 'Sunday roast', 'Pie and mash', 'Afternoon tea'],
        tips: ['Use contactless payment for public transport.', 'Check museum admission details.', 'Carry an umbrella or rain jacket.']
    },

    'kuala-lumpur': {
        name: 'Kuala Lumpur',
        country: 'Malaysia',
        tagline: 'A vibrant mix of modern towers and cultural traditions.',
        description: 'Kuala Lumpur is a lively capital with striking skyscrapers, colourful markets, diverse neighbourhoods and a celebrated mix of Malay, Chinese and Indian food.',
        image: commons('PetronastowersKLCBD.jpg'),
        stay: '3–4 days',
        bestTime: 'May to July and December to February',
        knownFor: 'Skyscrapers, culture and food',
        currency: 'Malaysian Ringgit',
        attractions: [
            {
                name: 'Petronas Twin Towers',
                category: 'Landmark',
                description: 'The iconic twin skyscrapers that define the Kuala Lumpur skyline.',
                image: commons('PetronastowersKLCBD.jpg')
            },
            {
                name: 'Batu Caves',
                category: 'Culture',
                description: 'A major Hindu religious site featuring limestone caves and a colourful staircase.',
                image: placeholder('Batu Caves')
            },
            {
                name: 'KL Tower',
                category: 'Viewpoint',
                description: 'A communications tower with panoramic views over the city.',
                image: placeholder('KL Tower')
            },
            {
                name: 'Central Market',
                category: 'Shopping',
                description: 'A historic market for local crafts, souvenirs and cultural products.',
                image: placeholder('Central Market')
            }
        ],
        hiddenGems: ['Kampung Baru', 'Thean Hou Temple', 'Perdana Botanical Gardens', 'Jalan Alor side streets'],
        foods: ['Nasi lemak', 'Roti canai', 'Satay', 'Laksa', 'Char kway teow'],
        tips: ['Use the rail network for convenient travel.', 'Carry water in the humid weather.', 'Check temple and attraction visiting rules.']
    }
};

export default destinations;
