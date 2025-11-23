"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.jwtSecret = exports.verify = exports.sign = void 0;
const crypto_1 = __importDefault(require("crypto"));
function base64URLEncode(input) {
    return Buffer.from(input)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}
const jwtSecret = process.env.JWT_SECRET;
exports.jwtSecret = jwtSecret;
const sign = (payload, secret, expiresInSec = 3600) => {
    const header = {
        alg: "HS256",
        typ: "JWT",
    };
    const exp = Math.floor(Date.now() / 1000) + expiresInSec;
    const payloadWithExp = { ...payload, exp };
    const encodedHeader = base64URLEncode(JSON.stringify(header));
    const encodedPayloadWithExp = base64URLEncode(JSON.stringify(payloadWithExp));
    const data = `${encodedHeader}.${encodedPayloadWithExp}`;
    const hmac = crypto_1.default.createHmac("sha256", secret);
    const signature = base64URLEncode(hmac.update(data).digest("base64url"));
    return `${encodedHeader}.${encodedPayloadWithExp}.${signature}`;
};
exports.sign = sign;
const verify = (token, jwtSecret) => {
    const [encodedHeader, encodedPayloadWithExp, signature] = token.split(".");
    const data = `${encodedHeader}.${encodedPayloadWithExp}`;
    const hmac = crypto_1.default.createHmac("sha256", jwtSecret);
    const expectedSig = base64URLEncode(hmac.update(data).digest("base64url"));
    if (expectedSig !== signature)
        throw new Error("Invalid token");
    const payload = JSON.parse(atob(encodedPayloadWithExp));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000))
        throw new Error("Token expired");
    return payload;
};
exports.verify = verify;
