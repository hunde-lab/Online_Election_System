const crypto = require('crypto');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 30 * 1000; // 30 seconds
const MAX_ATTEMPTS = 5;

const store = new Map();

const hashOtp = (otp) => {
    return crypto.createHash('sha256').update(String(otp)).digest('hex');
};

// Cleanup expired entries every 5 minutes without preventing process exit
const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
        if (entry.expiresAt <= now) {
            store.delete(key);
        }
    }
}, 5 * 60 * 1000);
if (cleanupTimer.unref) cleanupTimer.unref();

const issueOtp = (voterId) => {
    const key = String(voterId);
    const existing = store.get(key);
    const now = Date.now();

    if (existing && now - existing.issuedAt < RESEND_COOLDOWN_MS) {
        const waitSeconds = Math.ceil((RESEND_COOLDOWN_MS - (now - existing.issuedAt)) / 1000);
        return { error: `Please wait ${waitSeconds}s before requesting a new code.`, retryAfter: waitSeconds };
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    store.set(key, {
        otpHash: hashOtp(otp),
        expiresAt: now + OTP_TTL_MS,
        issuedAt: now,
        attempts: 0
    });

    return { otp, expiresInSeconds: Math.floor(OTP_TTL_MS / 1000) };
};

const verifyStoredOtp = (voterId, inputOtp) => {
    const key = String(voterId);
    const entry = store.get(key);

    if (!entry) {
        return { valid: false, reason: 'OTP expired or not requested. Please log in again.' };
    }

    if (entry.expiresAt <= Date.now()) {
        store.delete(key);
        return { valid: false, reason: 'OTP has expired. Please request a new code.' };
    }

    if (entry.attempts >= MAX_ATTEMPTS) {
        store.delete(key);
        return { valid: false, reason: 'Too many invalid attempts. Please log in again.' };
    }

    entry.attempts += 1;

    const inputHash = Buffer.from(hashOtp(inputOtp), 'hex');
    const storedHash = Buffer.from(entry.otpHash, 'hex');
    const isMatch = inputHash.length === storedHash.length && crypto.timingSafeEqual(inputHash, storedHash);

    if (!isMatch) {
        const remaining = MAX_ATTEMPTS - entry.attempts;
        return {
            valid: false,
            reason: remaining > 0
                ? `Invalid verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
                : 'Too many invalid attempts. Please log in again.'
        };
    }

    store.delete(key);
    return { valid: true };
};

module.exports = { issueOtp, verifyStoredOtp };
