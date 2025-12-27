require('dotenv').config();


const mongoose = require('mongoose');
const cities = require('./cities');
const { places, descriptors } = require('./seedhelpers');
const Campground = require('../models/campground');

const dbUrl = process.env.DB_URL || 'mongodb://127.0.0.1:27017/yelp-camp';

mongoose.connect(dbUrl);

const db = mongoose.connection;
db.on('error', console.error.bind(console, "connection error"));
db.once('open', () => {
    console.log('Database connected');
});

const sample = array => array[Math.floor(Math.random() * array.length)];

const generateImages = () => {
    const count = Math.floor(Math.random() * 3) + 1; // 1–3 images
    const images = [];

    for (let i = 0; i < count; i++) {
        images.push({
            url: `https://picsum.photos/800/60${i}?random=${Math.random()}`,
            filename: `seed-image-${i}`
        });
    }

    return images;
};

const seedDB = async () => {
    await Campground.deleteMany({});

    for (let i = 0; i < 300; i++) {
        const random1000 = Math.floor(Math.random() * 1000);
        const price = Math.floor(Math.random() * 20) + 10;

        const camp = new Campground({
            //YOU USER ID
            author: '6911e498b902e9181a4450a5',
            location: `${cities[random1000].city}, ${cities[random1000].state}`,
            title: `${sample(descriptors)} ${sample(places)}`,
            description: 'Lorem ipsum dolor sit amet consectetur adipisicing elit.',
            price,
            geometry: { type: 'Point', coordinates: [ cities[random1000].longitude,
                cities[random1000].latitude
            ] },
            images: generateImages()    // ← MULTIPLE RANDOM IMAGES
        });

        await camp.save();
    }
};

seedDB().then(() => {
    mongoose.connection.close();
});
