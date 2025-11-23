import crypto from "crypto";
interface IPayload {
   id: string;
   email: string;
}
function base64URLEncode(input: Buffer | string): string {
   return Buffer.from(input)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
}
const jwtSecret: string = process.env.JWT_SECRET!;
const sign = (
   payload: IPayload,
   secret: string,
   expiresInSec: number = 3600
): string => {
   const header = {
      alg: "HS256",
      typ: "JWT",
   };
   const exp = Math.floor(Date.now() / 1000) + expiresInSec;
   const payloadWithExp = { ...payload, exp };
   const encodedHeader = base64URLEncode(JSON.stringify(header));
   const encodedPayloadWithExp = base64URLEncode(
      JSON.stringify(payloadWithExp)
   );
   const data = `${encodedHeader}.${encodedPayloadWithExp}`;
   const hmac = crypto.createHmac("sha256", secret);
   const signature = base64URLEncode(hmac.update(data).digest("base64url"));
   return `${encodedHeader}.${encodedPayloadWithExp}.${signature}`;
};
const verify = (token: string, jwtSecret: string) => {
   const [encodedHeader, encodedPayloadWithExp, signature] = token.split(".");
   const data = `${encodedHeader}.${encodedPayloadWithExp}`;
   const hmac = crypto.createHmac("sha256", jwtSecret);
   const expectedSig = base64URLEncode(hmac.update(data).digest("base64url"));
   if (expectedSig !== signature) throw new Error("Invalid token");
   const payload = JSON.parse(atob(encodedPayloadWithExp));
   if (payload.exp && payload.exp < Math.floor(Date.now() / 1000))
      throw new Error("Token expired");
   return payload;
};

export { sign, verify, jwtSecret };
