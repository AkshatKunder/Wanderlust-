if(process.env.NODE_ENV !== "production"){
    require('dotenv').config();
}

const express = require('express');
const app = express();

// Vercel terminates TLS at its proxy; needed for secure session cookies.
app.set("trust proxy", 1);
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const cors = require('cors');
const ExpressError = require('./utils/ExpressError.js');
const session = require("express-session");
const { MongoStore } = require("connect-mongo");

const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const apiRouter = require("./routes/api");



const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({
    origin: clientOrigin,
    credentials: true,
}));
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.engine('ejs', ejsMate);


const MONGO_URL = process.env.ATLASDB_URL;

async function main() {
  await mongoose.connect(MONGO_URL);
}

main()
.then(() => {
    console.log("Connected to MongoDB");
})
.catch(err => {
    console.error("Error connecting to MongoDB:", err);
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.engine('ejs', ejsMate);

const store = new MongoStore({
    mongoUrl: MONGO_URL,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600
});

store.on("error", ()=>{
    console.log("SESSION STORE ERROR");
});


const sessionOptions = 
{
    store : store,
    secret : process.env.SECRET,    
    resave : false,
    saveUninitialized : true,
    cookie:{
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly : true,
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        secure: process.env.NODE_ENV === "production",
    },

}


// app.get('/', (req, res) => {
//     res.send('Hello World!');
// });




app.use(session(sessionOptions));
app.use(flash());


app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
})


// app.get("/demouser", async(req  ,res)=>{
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username : "student"
//     })

//     let registered = await User.register(fakeUser, "helloworld");
//     res.send(registered);
// })


app.use("/api", apiRouter);
app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews",reviewsRouter);
app.use("/",userRouter);



app.use ((req, res, next) => {
    if (req.path.startsWith("/api")) {
        return res.status(404).json({ error: { message: "Not found" } });
    }
    next(new ExpressError(404, 'Page Not Found'));
});


app.use((err, req, res, next) => {
    let { statusCode = 500 , message = "Something went wrong" } = err;
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid identifier.";
    }
    if (req.path.startsWith("/api")) {
        return res.status(statusCode).json({ error: { message } });
    }
    res.status(statusCode).render("error.ejs" , { err });
});


if (require.main === module) {
    const port = process.env.PORT || 8080;
    app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
    });
}

module.exports = app;
