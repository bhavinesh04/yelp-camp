 const sanitizeV5 = require('./utils/mongoSanitizeV5.js');
 
 if(process.env.NODE_ENV !='production'){
  require('dotenv').config();
 }
//  console.log("Loaded .env?", process.env.CLOUDINARY_SECRET ? "YES" : "NO");
// console.log("Secret Value:", process.env.CLOUDINARY_SECRET);


// console.log("Cloud Name:", process.env.CLOUDINARY_CLOUD_NAME);
// console.log("Key:", process.env.CLOUDINARY_KEY);
// console.log("Secret:", process.env.CLOUDINARY_SECRET);

 
 const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const ejsMate = require('ejs-mate');
const session= require('express-session');
const MongoStore = require('connect-mongo').default;

const flash = require('connect-flash');
const ExpressError = require('./utils/ExpressError');
const methodOverride = require('method-override');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user');
const helmet = require('helmet');
const db_url = process.env.DB_URL || 'mongodb://127.0.0.1:27017/yelp-camp';

mongoose.connect(db_url)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
  });


const store = MongoStore.create({
    mongoUrl: db_url,
    touchAfter: 24 * 60 * 60,
    crypto: {
        secret: 'thisshouldbeabettersecret!'
    }
});

store.on("error", function (e) {
  console.log("SESSION STORE ERROR", e);
});




// Import your models and routes
const userRoutes = require('./routes/users')
const Campground = require('./models/campground');
const Review = require('./models/review');
const campgroundRoutes = require('./routes/campgrounds');
const reviewRoutes = require('./routes/reviews');

// ✅ Initialize Express *before* using `app.use()`
 const app = express(); 
 app.set('query parser', 'extended');

// Database connection

// 'mongodb://localhost:27017/yelp-camp'
// mongoose.connect(db_url);

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
  console.log('Database connected');
});

// View engine and middleware setup
app.engine('ejs', ejsMate);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname,'public')));
app.use(sanitizeV5({ replaceWith: '_' }));



const sessionConfig={
  store,
  name:'session',
  secret: 'thiscouldbeabettersecret',
  resave: false,
  saveUninitialized: true,
  cookie: {
    httpOnly: true,
    // secure: true,
    expires:Date.now() + 1000 * 60 * 60 * 24* 7,
    maxAge :1000 * 60 * 60 * 24* 7,
  }
}
app.use(session(sessionConfig));
app.use(flash());
// app.use(helmet());
// app.use(helmet({ contentSecurityPolicy: false }));



const scriptSrcUrls = [
  "https://api.mapbox.com",
  "https://cdn.jsdelivr.net", 
];

const styleSrcUrls = [
  "https://api.mapbox.com",
  "https://fonts.googleapis.com",
];

const connectSrcUrls = [
  "https://api.mapbox.com",
  "https://events.mapbox.com",
];

const fontSrcUrls = [
  "https://fonts.gstatic.com",
];

const imgSrcUrls = [
  "https://res.cloudinary.com",
  "https://images.unsplash.com",
  "https://api.mapbox.com",
  "data:",
];

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: [],
        connectSrc: ["'self'", ...connectSrcUrls],
        scriptSrc: ["'self'", "'unsafe-inline'", ...scriptSrcUrls],
        styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
        workerSrc: ["'self'", "blob:"],
        objectSrc: [],
        imgSrc: ["'self'", "blob:", "data:", ...imgSrcUrls], //your cloudnary urls
        fontSrc: ["'self'", ...fontSrcUrls],
      },
      reportOnly: true, // 🔥 important
    },
  })
);


app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));


passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next)=>{
  console.log(req.query);
  res.locals.currentUser = req.user;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  console.log('Logged-in user:', req.user);
  next();
})


app.get('/fakeUser', async(req, res)=>{
  const user = new User({email: 'colt@gmail.com', username: 'colttt'})
 const newUser = await User.register(user, 'chicken');
 res.send(newUser);
})

// Routes
app.use('/', userRoutes);
app.use('/campgrounds', campgroundRoutes);
app.use('/campgrounds/:id/reviews', reviewRoutes);

// Root route
app.get('/', (req, res) => {
  res.render('home');
});

// ✅ Server start
app.listen(3000, () => {
  console.log('Serving on port 3000');
});
