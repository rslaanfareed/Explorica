
const mongoose = require('mongoose');

let cached = global.mongooseConnection;

if (!cached) {
    cached = global.mongooseConnection = {
        connection: null,
        promise: null
    };
}

const connectDB = async () => {
    if (cached.connection && mongoose.connection.readyState === 1) {
        return cached.connection;
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(process.env.MONGO_URI)
            .then(connection => connection)
            .catch(error => {
                cached.promise = null;
                throw error;
            });
    }

    try {
        cached.connection = await cached.promise;
        console.log('MongoDB Connected Successfully');
        return cached.connection;
    } catch (error) {
        console.error('MongoDB Connection Failed:', error.message);
        throw error;
    }
};

module.exports = connectDB;
