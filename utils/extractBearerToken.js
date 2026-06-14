/**
 * Extracts the JWT from the Authorization header (Bearer <token>).
 * @returns {string|null}
 */
function extractBearerToken(req) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}

module.exports = extractBearerToken;
