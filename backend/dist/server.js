"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
require("dotenv/config");
const cors_1 = __importDefault(require("cors"));
const express_session_1 = __importDefault(require("express-session"));
const database_1 = __importDefault(require("./config/database"));
const routes_1 = __importDefault(require("./routes/routes"));
const passport_1 = __importDefault(require("./config/passport"));
const PORT = process.env.PORT || "5000";
const app = (0, express_1.default)();
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true })); // Nếu có form data
app.use((0, cors_1.default)({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use((0, express_session_1.default)({
    secret: process.env.SESSION_SECRET || "supersecret",
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false, // true nếu dùng HTTPS
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 1 ngày
    },
}));
app.use(passport_1.default.initialize());
app.use(passport_1.default.session());
(0, database_1.default)();
(0, routes_1.default)(app);
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
