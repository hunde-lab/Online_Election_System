const { Party, Vote, Voter } = require('../models');
const { sequelize } = require('../config/database');
const { getCurrentElectionState } = require('../utils/electionHelper');

const buildPublicElectionPayload = (election) => {
    let result_type = 'FINAL';
    if (election.status === 'OPEN') {
        result_type = election.results_published ? 'PRELIMINARY' : 'HIDDEN';
    } else if (!election.results_published) {
        result_type = 'HIDDEN';
    }

    return {
        title: election.title,
        description: election.description,
        status: election.status,
        effective_open: election.effective_open,
        schedule_state: election.schedule_state,
        start_at: election.start_at,
        end_at: election.end_at,
        results_published: election.results_published,
        result_type,
        updated_at: election.updated_at
    };
};

// @desc    Get public election status & metadata (powers landing/dashboard/countdown)
// @route   GET /api/results/status
// @access  Public
const getPublicStatus = async (req, res, next) => {
    try {
        const [election, totalVoters, totalParties, totalVotes] = await Promise.all([
            getCurrentElectionState(),
            Voter.count(),
            Party.count(),
            Vote.count()
        ]);

        const turnout = totalVoters > 0
            ? Number(((totalVotes / totalVoters) * 100).toFixed(2))
            : 0;

        res.json({
            success: true,
            data: {
                election: buildPublicElectionPayload(election),
                total_voters: totalVoters,
                total_parties: totalParties,
                total_votes: totalVotes,
                turnout
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get public election results (respects publication rule, includes 0-vote parties & ties)
// @route   GET /api/results
// @access  Public
const getPublicResults = async (req, res, next) => {
    try {
        const [election, totalVotes, totalVoters, parties] = await Promise.all([
            getCurrentElectionState(),
            Vote.count(),
            Voter.count(),
            Party.findAll({
                attributes: ['id', 'name', 'symbol', 'leader', 'founded_year', 'color_code'],
                order: [['name', 'ASC']],
                raw: true
            })
        ]);

        const turnout = totalVoters > 0
            ? Number(((totalVotes / totalVoters) * 100).toFixed(2))
            : 0;

        const electionMeta = buildPublicElectionPayload(election);

        // If admin chose to withhold results until published
        if (!election.results_published) {
            return res.json({
                success: true,
                data: {
                    election: electionMeta,
                    results_hidden: true,
                    total_votes: totalVotes,
                    total_voters: totalVoters,
                    remaining_voters: Math.max(0, totalVoters - totalVotes),
                    turnout,
                    is_tie: false,
                    leading_parties: [],
                    results: [],
                    last_updated: new Date().toISOString()
                }
            });
        }

        const voteRows = await Vote.findAll({
            attributes: [
                'party_id',
                [sequelize.fn('COUNT', sequelize.col('id')), 'vote_count']
            ],
            group: ['party_id'],
            raw: true
        });

        const countMap = new Map(voteRows.map((r) => [r.party_id, parseInt(r.vote_count, 10) || 0]));

        const partyResults = parties
            .map((party) => {
                const votes = countMap.get(party.id) || 0;
                const percentage = totalVotes > 0
                    ? Number(((votes / totalVotes) * 100).toFixed(2))
                    : 0;
                return {
                    party_id: party.id,
                    party_name: party.name,
                    symbol: party.symbol,
                    leader: party.leader,
                    founded_year: party.founded_year,
                    color_code: party.color_code,
                    votes,
                    percentage
                };
            })
            .sort((a, b) => b.votes - a.votes || a.party_name.localeCompare(b.party_name));

        const maxVotes = partyResults.length > 0 ? partyResults[0].votes : 0;
        const leadingParties = maxVotes > 0 ? partyResults.filter((p) => p.votes === maxVotes) : [];
        const isTie = leadingParties.length > 1;

        res.json({
            success: true,
            data: {
                election: electionMeta,
                results_hidden: false,
                total_votes: totalVotes,
                total_voters: totalVoters,
                remaining_voters: Math.max(0, totalVoters - totalVotes),
                turnout,
                is_tie: isTie,
                leading_parties: leadingParties,
                results: partyResults,
                last_updated: new Date().toISOString()
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get leading party (supports ties and respects publication flag)
// @route   GET /api/results/leading
// @access  Public
const getLeadingParty = async (req, res, next) => {
    try {
        const election = await getCurrentElectionState();
        if (!election.results_published) {
            return res.json({
                success: true,
                data: null,
                results_hidden: true,
                election_status: election.status,
                message: 'Results are currently withheld by election administrators.'
            });
        }

        const voteRows = await Vote.findAll({
            attributes: [
                'party_id',
                [sequelize.fn('COUNT', sequelize.col('id')), 'vote_count']
            ],
            group: ['party_id'],
            order: [[sequelize.literal('vote_count'), 'DESC']],
            raw: true
        });

        if (voteRows.length === 0) {
            return res.json({
                success: true,
                data: null,
                is_tie: false,
                leading_parties: [],
                election_status: election.status,
                message: 'No votes cast yet.'
            });
        }

        const maxVotes = parseInt(voteRows[0].vote_count, 10);
        const topIds = voteRows
            .filter((r) => parseInt(r.vote_count, 10) === maxVotes)
            .map((r) => r.party_id);

        const topParties = await Party.findAll({
            where: { id: topIds },
            attributes: ['id', 'name', 'leader', 'color_code', 'symbol'],
            raw: true
        });

        const formatted = topParties.map((p) => ({
            party_id: p.id,
            party_name: p.name,
            leader: p.leader,
            symbol: p.symbol,
            votes: maxVotes,
            color_code: p.color_code
        }));

        res.json({
            success: true,
            data: formatted[0] || null,
            is_tie: formatted.length > 1,
            leading_parties: formatted,
            election_status: election.status
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPublicStatus,
    getPublicResults,
    getLeadingParty
};
