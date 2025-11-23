import express from "express";
import "dotenv/config";
import cors from "cors";
import session from "express-session";
import database from "./config/database";
import routes from "./routes/routes";
import passport from "./config/passport";

const PORT: string = process.env.PORT || "5000";
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Nếu có form data

app.use(
   cors({
      origin: "http://localhost:5173",
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
   })
);

app.use(
   session({
      secret: process.env.SESSION_SECRET || "supersecret",
      resave: false,
      saveUninitialized: false,
      cookie: {
         secure: false, // true nếu dùng HTTPS
         httpOnly: true,
         maxAge: 24 * 60 * 60 * 1000, // 1 ngày
      },
   })
);

app.use(passport.initialize());
app.use(passport.session());
database();
routes(app);

app.listen(PORT, () => {
   console.log(`Server running at http://localhost:${PORT}`);
});
