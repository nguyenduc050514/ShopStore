"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const passport_1 = __importDefault(require("passport"));
const passport_google_oauth20_1 = require("passport-google-oauth20");
const passport_facebook_1 = require("passport-facebook");
const OAUTH_CONFIG = {
    google: {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: "http://localhost:5000/api/auth/google/callback",
    },
    facebook: {
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: "http://localhost:5000/api/auth/facebook/callback",
    },
};
passport_1.default.serializeUser((user, done) => {
    done(null, user);
});
passport_1.default.deserializeUser((obj, done) => {
    done(null, obj);
});
passport_1.default.use(new passport_google_oauth20_1.Strategy(OAUTH_CONFIG.google, (accessToken, refreshToken, profile, done) => {
    return done(null, profile);
}));
passport_1.default.use(new passport_facebook_1.Strategy({
    ...OAUTH_CONFIG.facebook,
    profileFields: ["id", "displayName", "emails", "photos"],
    enableProof: true,
}, (accessToken, refreshToken, profile, done) => {
    return done(null, profile);
}));
exports.default = passport_1.default;
