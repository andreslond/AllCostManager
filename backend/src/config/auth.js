const { createRemoteJWKSet, jwtVerify } = require("jose");

const SUPABASE_URL = process.env.SUPABASE_URL;
const ISSUER = `${SUPABASE_URL}/auth/v1`;
const JWKS_URL = new URL(`${SUPABASE_URL}/auth/v1/.well-known/jwks.json`);

const JWKS = createRemoteJWKSet(JWKS_URL);

async function verifyJWT(token) {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: ISSUER,
  });

  return payload;
}

module.exports = { verifyJWT };