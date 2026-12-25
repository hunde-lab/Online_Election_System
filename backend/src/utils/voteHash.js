const crypto = require('crypto');

/**
 * Generates an unpredictable SHA-256 receipt hash without deterministically
 * encoding voter_id + party_id so the receipt cannot be brute-forced to reveal a choice.
 */
const generateVoteHash = () => {
    const nonce = crypto.randomBytes(32).toString('hex');
    const timestamp = Date.now().toString();
    return crypto.createHash('sha256').update(`${nonce}:${timestamp}`).digest('hex');
};

module.exports = {
    generateVoteHash
};
