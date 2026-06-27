const { Party, Vote, Voter } = require('../models');
const { sequelize } = require('../config/database');

// @desc    Get public election results
// @route   GET /api/results
// @access  Public
const getPublicResults = async (req, res, next) => {
    try {
        // Get total votes
        const totalVotes = await Vote.count();

        // Get votes per party
        const votesPerParty = await Vote.findAll({
            attributes: [
                'party_id',
                [sequelize.fn('COUNT', sequelize.col('party_id')), 'vote_count']
            ],
            include: [{
                model: Party,
                attributes: ['id', 'name', 'symbol', 'leader', 'color_code']
            }],
            group: ['party_id', 'Party.id'],
            order: [[sequelize.literal('vote_count'), 'DESC']]
        });

        // Format results
        const partyResults = votesPerParty.map(vote => ({
            party_id: vote.party_id,
            party_name: vote.Party.name,
            symbol: vote.Party.symbol,
            leader: vote.Party.leader,
            color_code: vote.Party.color_code,
            votes: parseInt(vote.dataValues.vote_count),
            percentage: totalVotes > 0 
                ? ((parseInt(vote.dataValues.vote_count) / totalVotes) * 100).toFixed(2)
                : 0
        }));

        // Get total registered voters for turnout calculation
        const totalVoters = await Voter.count();
        const turnout = totalVoters > 0 
            ? ((totalVotes / totalVoters) * 100).toFixed(2)
            : 0;

        res.json({
            success: true,
            data: {
                total_votes: totalVotes,
                total_voters: totalVoters,
                turnout: turnout,
                results: partyResults,
                last_updated: new Date().toISOString()
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get leading party
// @route   GET /api/results/leading
// @access  Public
const getLeadingParty = async (req, res, next) => {
    try {
        const leadingParty = await Vote.findAll({
            attributes: [
                'party_id',
                [sequelize.fn('COUNT', sequelize.col('party_id')), 'vote_count']
            ],
            include: [{
                model: Party,
                attributes: ['name', 'leader', 'color_code']
            }],
            group: ['party_id', 'Party.id'],
            order: [[sequelize.literal('vote_count'), 'DESC']],
            limit: 1
        });

        if (leadingParty.length === 0) {
            return res.json({
                success: true,
                data: null,
                message: 'No votes cast yet'
            });
        }

        res.json({
            success: true,
            data: {
                party_name: leadingParty[0].Party.name,
                leader: leadingParty[0].Party.leader,
                votes: parseInt(leadingParty[0].dataValues.vote_count),
                color_code: leadingParty[0].Party.color_code
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPublicResults,
    getLeadingParty
};