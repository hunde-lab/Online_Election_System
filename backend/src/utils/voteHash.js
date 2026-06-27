const crypto = require('crypto');

const generateVoteHash = (voterId, partyId, timestamp) => {
    const data = `${voterId}-${partyId}-${timestamp}-${process.env.JWT_SECRET}`;
    return crypto.createHash('sha256').update(data).digest('hex');
};

module.exports = {
    generateVoteHash
};