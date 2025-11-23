import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as FacebookStrategy } from "passport-facebook";

const OAUTH_CONFIG = {
   google: {
      clientID: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      callbackURL: "http://localhost:5000/api/auth/google/callback",
   },
   facebook: {
      clientID: process.env.FACEBOOK_APP_ID as string,
      clientSecret: process.env.FACEBOOK_APP_SECRET as string,
      callbackURL: "http://localhost:5000/api/auth/facebook/callback",
   },
};

passport.serializeUser((user: any, done) => {
   done(null, user);
});

passport.deserializeUser((obj: any, done) => {
   done(null, obj as Express.User);
});

passport.use(
   new GoogleStrategy(
      OAUTH_CONFIG.google,
      (accessToken, refreshToken, profile, done) => {
         return done(null, profile);
      }
   )
);

passport.use(
   new FacebookStrategy(
      {
         ...OAUTH_CONFIG.facebook,
         profileFields: ["id", "displayName", "emails", "photos"],
         enableProof: true,
      },
      (accessToken, refreshToken, profile, done) => {
         return done(null, profile);
      }
   )
);

export default passport;
