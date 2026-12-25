const { ElectionStatus, ElectionSetting, Admin } = require('../models');

const DEFAULT_SETTINGS = {
    title: 'General Election',
    description: 'Cast your ballot securely using verified voter credentials.',
    start_at: null,
    end_at: null,
    results_published: true,
    updated_at: null
};

const getCurrentElectionState = async (transaction = null) => {
    const queryOpts = transaction ? { transaction } : {};

    const latestStatus = await ElectionStatus.findOne({
        order: [['updated_at', 'DESC'], ['id', 'DESC']],
        include: [{
            model: Admin,
            attributes: ['username', 'email'],
            required: false
        }],
        ...queryOpts
    });

    let settings = { ...DEFAULT_SETTINGS };
    try {
        const latestSetting = await ElectionSetting.findOne({
            order: [['updated_at', 'DESC'], ['id', 'DESC']],
            ...queryOpts
        });
        if (latestSetting) {
            settings = {
                title: latestSetting.title || DEFAULT_SETTINGS.title,
                description: latestSetting.description ?? DEFAULT_SETTINGS.description,
                start_at: latestSetting.start_at,
                end_at: latestSetting.end_at,
                results_published: Boolean(latestSetting.results_published),
                updated_at: latestSetting.updated_at
            };
        }
    } catch {
        // Gracefully fallback if election_settings table has not been migrated yet
    }

    const status = latestStatus ? latestStatus.status : 'CLOSED';
    const now = Date.now();
    const startMs = settings.start_at ? new Date(settings.start_at).getTime() : null;
    const endMs = settings.end_at ? new Date(settings.end_at).getTime() : null;

    const beforeStart = startMs !== null && !Number.isNaN(startMs) && now < startMs;
    const afterEnd = endMs !== null && !Number.isNaN(endMs) && now > endMs;

    const effectiveOpen = status === 'OPEN' && !beforeStart && !afterEnd;

    let schedule_state = 'unscheduled';
    if (beforeStart) schedule_state = 'upcoming';
    else if (afterEnd) schedule_state = 'ended';
    else if (startMs !== null || endMs !== null) schedule_state = 'active';

    return {
        status,
        effective_open: effectiveOpen,
        schedule_state,
        title: settings.title,
        description: settings.description,
        start_at: settings.start_at,
        end_at: settings.end_at,
        results_published: settings.results_published,
        updated_at: latestStatus ? latestStatus.updated_at : settings.updated_at,
        updated_by_admin: latestStatus && latestStatus.Admin ? latestStatus.Admin : null
    };
};

module.exports = { getCurrentElectionState };
