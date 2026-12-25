const { ActivityLog } = require('../models');

/**
 * Records non-sensitive audit events.
 * NEVER pass passwords, JWTs, OTP codes, or a voter's selected party to this logger.
 */
const logActivity = async ({ actor_type = 'system', actor_id = null, action, entity_type = null, entity_id = null, details = null }) => {
    try {
        await ActivityLog.create({
            actor_type,
            actor_id,
            action: String(action).slice(0, 80),
            entity_type: entity_type ? String(entity_type).slice(0, 50) : null,
            entity_id: entity_id ?? null,
            details: details ? String(details).slice(0, 255) : null
        });
    } catch {
        // Non-blocking: never fail an election operation if audit table is missing or busy
    }
};

module.exports = { logActivity };
