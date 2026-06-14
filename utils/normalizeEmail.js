/**
 * Normalizes email for storage and lookup (trim + lowercase only).
 * Avoids aggressive transforms (e.g. Gmail dot removal) that break login matching.
 */
function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

/**
 * Returns email variants for MongoDB lookup (supports legacy Gmail dot-stripped accounts).
 */
function getEmailLookupVariants(email) {
  const normalized = normalizeEmail(email);
  const variants = new Set([normalized]);

  const [local, domain] = normalized.split('@');
  const isGmail = domain === 'gmail.com' || domain === 'googlemail.com';

  if (isGmail && local) {
    variants.add(`${local.replace(/\./g, '')}@${domain}`);
  }

  return [...variants];
}

module.exports = normalizeEmail;
module.exports.getEmailLookupVariants = getEmailLookupVariants;
