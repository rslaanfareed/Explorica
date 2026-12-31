
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const routeRoutes = require('./routes/routeRoutes');
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const tripRoutes = require('./routes/tripRoutes');
const itineraryRoutes = require('./routes/itineraryRoutes');
const placeRoutes = require('./routes/placeRoutes');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/routes', routeRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/itinerary', itineraryRoutes);
app.use('/api/places', placeRoutes);

app.get('/', (req, res) => {
    res.send('Welcome to Explorica API!');
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Server startup failed:', error.message);
        process.exit(1);
    }
};

startServer();
