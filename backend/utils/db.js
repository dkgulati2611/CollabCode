const mongoose = require('mongoose');

require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/collabcode';

const connectDB = async () => {
    try {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(MONGO_URI);
        }
        console.log("Mongo DB connected");
    } catch (err) {
        console.log("error occured while connecting db", err.message);
    }
};

module.exports = connectDB; 