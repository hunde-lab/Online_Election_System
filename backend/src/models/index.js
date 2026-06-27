const Voter = require('./Voter');
const Party = require('./Party');
const Vote = require('./Vote');
const Admin = require('./Admin');
const ElectionStatus = require('./ElectionStatus');

// Define associations
Voter.hasOne(Vote, { foreignKey: 'voter_id' });
Vote.belongsTo(Voter, { foreignKey: 'voter_id' });

Party.hasMany(Vote, { foreignKey: 'party_id' });
Vote.belongsTo(Party, { foreignKey: 'party_id' });

Admin.hasMany(ElectionStatus, { foreignKey: 'updated_by' });
ElectionStatus.belongsTo(Admin, { foreignKey: 'updated_by' });

module.exports = {
    Voter,
    Party,
    Vote,
    Admin,
    ElectionStatus
};