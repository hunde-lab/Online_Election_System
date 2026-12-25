const { Op } = require('sequelize');
const { Admin, Party, Voter, Vote, ElectionStatus, ElectionSetting, ActivityLog } = require('../models');
const { sequelize } = require('../config/database');
const generateToken = require('../utils/generateToken');
const { getCurrentElectionState } = require('../utils/electionHelper');
const { logActivity } = require('../utils/activityLogger');

const ALLOWED_VOTER_SORT = new Set(['id', 'fayda_id', 'full_name', 'date_of_birth', 'has_voted', 'created_at']);

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
const adminLogin = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const admin = await Admin.findOne({ where: { email: email.toLowerCase() } });
        if (!admin) {
            return res.status(401).json({
                success: false,
                error: 'Invalid email or password.'
            });
        }

        const isPasswordValid = await admin.validatePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: 'Invalid email or password.'
            });
        }

        await admin.update({ last_login: new Date() });
        const token = generateToken(admin.id, admin.role);

        await logActivity({
            actor_type: 'admin',
            actor_id: admin.id,
            action: 'ADMIN_LOGIN',
            entity_type: 'admin',
            entity_id: admin.id,
            details: `Admin ${admin.username} signed in`
        });

        res.json({
            success: true,
            data: {
                id: admin.id,
                username: admin.username,
                email: admin.email,
                role: admin.role,
                last_login: admin.last_login,
                token
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get admin profile
// @route   GET /api/admin/profile
// @access  Private/Admin
const getAdminProfile = async (req, res, next) => {
    try {
        const admin = await Admin.findByPk(req.user.id, {
            attributes: { exclude: ['password_hash'] }
        });

        res.json({
            success: true,
            data: admin
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all parties with vote counts (no voter identity exposed)
// @route   GET /api/admin/parties
// @access  Private/Admin
const getAllParties = async (req, res, next) => {
    try {
        const [parties, voteRows] = await Promise.all([
            Party.findAll({ order: [['name', 'ASC']] }),
            Vote.findAll({
                attributes: [
                    'party_id',
                    [sequelize.fn('COUNT', sequelize.col('id')), 'vote_count']
                ],
                group: ['party_id'],
                raw: true
            })
        ]);

        const countMap = new Map(voteRows.map((row) => [row.party_id, parseInt(row.vote_count, 10) || 0]));

        const enriched = parties.map((p) => ({
            ...p.toJSON(),
            vote_count: countMap.get(p.id) || 0
        }));

        res.json({
            success: true,
            data: enriched
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new party
// @route   POST /api/admin/parties
// @access  Private/Admin
const createParty = async (req, res, next) => {
    try {
        const payload = {
            name: req.body.name,
            symbol: req.body.symbol,
            leader: req.body.leader,
            founded_year: req.body.founded_year ? Number(req.body.founded_year) : null,
            description: req.body.description || null,
            color_code: req.body.color_code || '#2563EB'
        };

        const party = await Party.create(payload);

        await logActivity({
            actor_type: 'admin',
            actor_id: req.user.id,
            action: 'PARTY_CREATED',
            entity_type: 'party',
            entity_id: party.id,
            details: `Created party "${party.name}"`
        });

        res.status(201).json({
            success: true,
            data: { ...party.toJSON(), vote_count: 0 },
            message: 'Party created successfully.'
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                error: 'A party with this name already exists.'
            });
        }
        next(error);
    }
};

// @desc    Update party
// @route   PUT /api/admin/parties/:id
// @access  Private/Admin
const updateParty = async (req, res, next) => {
    try {
        const { id } = req.params;
        const party = await Party.findByPk(id);

        if (!party) {
            return res.status(404).json({
                success: false,
                error: 'Party not found.'
            });
        }

        const payload = {
            name: req.body.name,
            symbol: req.body.symbol,
            leader: req.body.leader,
            founded_year: req.body.founded_year ? Number(req.body.founded_year) : null,
            description: req.body.description ?? party.description,
            color_code: req.body.color_code || party.color_code
        };

        await party.update(payload);

        await logActivity({
            actor_type: 'admin',
            actor_id: req.user.id,
            action: 'PARTY_UPDATED',
            entity_type: 'party',
            entity_id: party.id,
            details: `Updated party "${party.name}"`
        });

        res.json({
            success: true,
            data: party,
            message: 'Party updated successfully.'
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                error: 'A party with this name already exists.'
            });
        }
        next(error);
    }
};

// @desc    Delete party (blocked if votes exist)
// @route   DELETE /api/admin/parties/:id
// @access  Private/Admin
const deleteParty = async (req, res, next) => {
    try {
        const { id } = req.params;
        const party = await Party.findByPk(id);

        if (!party) {
            return res.status(404).json({
                success: false,
                error: 'Party not found.'
            });
        }

        const voteCount = await Vote.count({ where: { party_id: id } });
        if (voteCount > 0) {
            return res.status(400).json({
                success: false,
                error: `Cannot delete "${party.name}" because it already has ${voteCount} recorded vote(s).`
            });
        }

        const name = party.name;
        await party.destroy();

        await logActivity({
            actor_type: 'admin',
            actor_id: req.user.id,
            action: 'PARTY_DELETED',
            entity_type: 'party',
            entity_id: Number(id),
            details: `Deleted party "${name}"`
        });

        res.json({
            success: true,
            message: 'Party deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get combined election status & scheduling settings
// @route   GET /api/admin/election-status
// @access  Private/Admin
const getElectionStatus = async (req, res, next) => {
    try {
        const election = await getCurrentElectionState();
        res.json({
            success: true,
            data: election
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update election status and/or schedule/publication settings
// @route   PUT /api/admin/election-status
// @access  Private/Admin
const updateElectionStatus = async (req, res, next) => {
    try {
        const { status, title, description, start_at, end_at, results_published } = req.body;

        if (start_at && end_at && new Date(end_at).getTime() <= new Date(start_at).getTime()) {
            return res.status(400).json({
                success: false,
                error: 'Election end time must be after the start time.'
            });
        }

        if (status) {
            await ElectionStatus.create({
                status,
                updated_by: req.user.id
            });
        }

        const hasSettingsUpdate =
            title !== undefined ||
            description !== undefined ||
            start_at !== undefined ||
            end_at !== undefined ||
            results_published !== undefined;

        if (hasSettingsUpdate) {
            const existing = await ElectionSetting.findOne({ order: [['updated_at', 'DESC'], ['id', 'DESC']] });
            const nextValues = {
                title: title !== undefined ? title : (existing?.title || 'General Election'),
                description: description !== undefined ? description : (existing?.description || ''),
                start_at: start_at !== undefined ? (start_at || null) : (existing?.start_at || null),
                end_at: end_at !== undefined ? (end_at || null) : (existing?.end_at || null),
                results_published: results_published !== undefined
                    ? Boolean(results_published)
                    : (existing ? Boolean(existing.results_published) : true),
                updated_by: req.user.id
            };

            if (existing) {
                await existing.update(nextValues);
            } else {
                await ElectionSetting.create(nextValues);
            }
        }

        const updated = await getCurrentElectionState();

        await logActivity({
            actor_type: 'admin',
            actor_id: req.user.id,
            action: status ? `ELECTION_${status}` : 'ELECTION_SETTINGS_UPDATED',
            entity_type: 'election',
            entity_id: null,
            details: status
                ? `Election status set to ${status}`
                : `Updated election settings (${updated.title})`
        });

        res.json({
            success: true,
            data: updated,
            message: status
                ? `Election is now ${status}.`
                : 'Election settings updated successfully.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get election statistics (includes 0-vote parties, leader, ties)
// @route   GET /api/admin/stats
// @access  Private/Admin
const getElectionStats = async (req, res, next) => {
    try {
        const [totalVoters, totalVotes, parties, voteRows, election] = await Promise.all([
            Voter.count(),
            Vote.count(),
            Party.findAll({
                attributes: ['id', 'name', 'symbol', 'leader', 'color_code', 'founded_year'],
                order: [['name', 'ASC']],
                raw: true
            }),
            Vote.findAll({
                attributes: [
                    'party_id',
                    [sequelize.fn('COUNT', sequelize.col('id')), 'vote_count']
                ],
                group: ['party_id'],
                raw: true
            }),
            getCurrentElectionState()
        ]);

        const countMap = new Map(voteRows.map((r) => [r.party_id, parseInt(r.vote_count, 10) || 0]));

        const partyResults = parties
            .map((party) => {
                const count = countMap.get(party.id) || 0;
                const pct = totalVotes > 0 ? Number(((count / totalVotes) * 100).toFixed(2)) : 0;
                return {
                    party_id: party.id,
                    party_name: party.name,
                    symbol: party.symbol,
                    leader: party.leader,
                    founded_year: party.founded_year,
                    color_code: party.color_code,
                    vote_count: count,
                    votes: count,
                    percentage: pct
                };
            })
            .sort((a, b) => b.vote_count - a.vote_count || a.party_name.localeCompare(b.party_name));

        const maxVotes = partyResults.length > 0 ? partyResults[0].vote_count : 0;
        const leadingParties = maxVotes > 0 ? partyResults.filter((p) => p.vote_count === maxVotes) : [];
        const isTie = leadingParties.length > 1;
        const topParty = leadingParties.length > 0 ? leadingParties[0] : null;

        const voterTurnout = totalVoters > 0
            ? Number(((totalVotes / totalVoters) * 100).toFixed(2))
            : 0;

        res.json({
            success: true,
            data: {
                overview: {
                    total_voters: totalVoters,
                    total_votes: totalVotes,
                    voter_turnout: voterTurnout,
                    remaining_voters: Math.max(0, totalVoters - totalVotes),
                    total_parties: parties.length
                },
                election_status: election,
                party_results: partyResults,
                is_tie: isTie,
                leading_parties: leadingParties.map((p) => ({
                    party_id: p.party_id,
                    name: p.party_name,
                    leader: p.leader,
                    votes: p.vote_count,
                    percentage: p.percentage,
                    color_code: p.color_code
                })),
                leading_party: topParty ? {
                    name: topParty.party_name,
                    leader: topParty.leader,
                    votes: topParty.vote_count,
                    percentage: topParty.percentage,
                    color_code: topParty.color_code,
                    is_tie: isTie
                } : null
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all voters with search, filter, sort, pagination (never exposes ballot choice)
// @route   GET /api/admin/voters
// @access  Private/Admin
const getAllVoters = async (req, res, next) => {
    try {
        const search = (req.query.search || '').trim();
        const status = (req.query.status || 'all').toLowerCase();
        const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '50', 10) || 50));
        const sortBy = ALLOWED_VOTER_SORT.has(req.query.sortBy) ? req.query.sortBy : 'created_at';
        const order = String(req.query.order || 'DESC').toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const where = {};
        if (search) {
            where[Op.or] = [
                { fayda_id: { [Op.like]: `%${search}%` } },
                { full_name: { [Op.like]: `%${search}%` } }
            ];
        }
        if (status === 'voted') where.has_voted = true;
        if (status === 'pending' || status === 'not_voted') where.has_voted = false;

        const { rows, count } = await Voter.findAndCountAll({
            where,
            attributes: ['id', 'fayda_id', 'full_name', 'date_of_birth', 'has_voted', 'created_at'],
            order: [[sortBy, order]],
            limit,
            offset: (page - 1) * limit
        });

        res.json({
            success: true,
            data: rows,
            pagination: {
                page,
                limit,
                total: count,
                total_pages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Register a new voter (Admin)
// @route   POST /api/admin/voters
// @access  Private/Admin
const createVoter = async (req, res, next) => {
    try {
        const { fayda_id, full_name, date_of_birth } = req.body;
        const voter = await Voter.create({
            fayda_id,
            full_name,
            date_of_birth,
            has_voted: false
        });

        await logActivity({
            actor_type: 'admin',
            actor_id: req.user.id,
            action: 'VOTER_REGISTERED',
            entity_type: 'voter',
            entity_id: voter.id,
            details: `Registered voter ${voter.fayda_id}`
        });

        res.status(201).json({
            success: true,
            data: voter,
            message: 'Voter registered successfully.'
        });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                error: 'A voter with this Fayda ID is already registered.'
            });
        }
        next(error);
    }
};

// @desc    Update voter details (never resets has_voted)
// @route   PUT /api/admin/voters/:id
// @access  Private/Admin
const updateVoter = async (req, res, next) => {
    try {
        const voter = await Voter.findByPk(req.params.id);
        if (!voter) {
            return res.status(404).json({ success: false, error: 'Voter not found.' });
        }

        const updates = {};
        if (req.body.full_name !== undefined) updates.full_name = req.body.full_name;
        if (req.body.date_of_birth !== undefined) updates.date_of_birth = req.body.date_of_birth;

        await voter.update(updates);

        await logActivity({
            actor_type: 'admin',
            actor_id: req.user.id,
            action: 'VOTER_UPDATED',
            entity_type: 'voter',
            entity_id: voter.id,
            details: `Updated voter record ${voter.fayda_id}`
        });

        res.json({
            success: true,
            data: voter,
            message: 'Voter record updated successfully.'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get recent non-sensitive administrative/system activity logs
// @route   GET /api/admin/activity-logs
// @access  Private/Admin
const getActivityLogs = async (req, res) => {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '25', 10) || 25));
    try {
        const logs = await ActivityLog.findAll({
            order: [['created_at', 'DESC'], ['id', 'DESC']],
            limit
        });
        res.json({
            success: true,
            data: logs
        });
    } catch {
        res.json({
            success: true,
            data: []
        });
    }
};

module.exports = {
    adminLogin,
    getAdminProfile,
    getAllParties,
    createParty,
    updateParty,
    deleteParty,
    getElectionStatus,
    updateElectionStatus,
    getElectionStats,
    getAllVoters,
    createVoter,
    updateVoter,
    getActivityLogs
};
