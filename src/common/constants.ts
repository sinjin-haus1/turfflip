/**
 * Single source of truth for the JWT secret.
 *
 * The signing side (AccountsModule -> JwtModule) and the verifying side
 * (JwtStrategy) MUST resolve to the same value, otherwise every authenticated
 * request fails with "Unauthorized" even though the token was signed correctly.
 */
export const JWT_SECRET = process.env.JWT_SECRET || 'turfflip-secret-key';
