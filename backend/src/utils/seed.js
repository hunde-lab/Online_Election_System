/**
 * Safe, idempotent database seed script.
 * Only inserts default records when they do not already exist.
 * Never drops tables or deletes existing data.
 *
 * Usage: node src/utils/seed.js
 */
require('dotenv').config();
const { testConnection, ensureAuxiliaryTables } = require('../config/database');
const { Admin, Party, Voter, ElectionStatus, ElectionSetting } = require('../models');

const runSeed = async () => {
    const connected = await testConnection();
    if (!connected) {
        process.exit(1);
    }

    await ensureAuxiliaryTables();

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@election.com').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword || adminPassword.length < 8) {
        console.error('Set ADMIN_PASSWORD (min 8 chars) in backend/.env before running the seed script.');
        process.exit(1);
    }

    // 1. Default admin (created only if missing)
    const [admin, adminCreated] = await Admin.findOrCreate({
        where: { email: adminEmail },
        defaults: {
            username: 'admin',
            email: adminEmail,
            password_hash: adminPassword, // Admin model hook hashes this automatically
            role: 'super_admin'
        }
    });
    console.log(adminCreated ? `Created default admin: ${adminEmail}` : `Admin already exists: ${adminEmail}`);

    // 2. Sample parties (only inserted if table is empty or name missing)
    const sampleParties = [
        {
            name: 'Unity & Progress Party',
            symbol: 'UPP',
            leader: 'Abebe Kebede',
            founded_year: 2012,
            description: 'Focused on inclusive economic growth, digital public services, and transparent governance.',
            color_code: '#2563EB'
        },
        {
            name: 'Green Future Alliance',
            symbol: 'GFA',
            leader: 'Sara Mohammed',
            founded_year: 2015,
            description: 'Championing sustainable infrastructure, clean energy, and resilient communities.',
            color_code: '#0D9488'
        },
        {
            name: 'Civic Reform Coalition',
            symbol: 'CRC',
            leader: 'Daniel Tesfaye',
            founded_year: 2018,
            description: 'Promoting institutional accountability, education investment, and youth innovation.',
            color_code: '#D6A84F'
        },
        {
            name: 'People First Movement',
            symbol: 'PFM',
            leader: 'Meron Girma',
            founded_year: 2009,
            description: 'Dedicated to healthcare access, social equity, and strong local representation.',
            color_code: '#102A43'
        }
    ];

    let createdParties = 0;
    for (const party of sampleParties) {
        const [, created] = await Party.findOrCreate({
            where: { name: party.name },
            defaults: party
        });
        if (created) createdParties += 1;
    }
    console.log(`Parties checked (${createdParties} newly inserted).`);

    // 3. Sample demo voters (only inserted if Fayda ID missing)
    const sampleVoters = [
        { fayda_id: 'FAYDA001', full_name: 'Hanna Bekele', date_of_birth: '1990-01-01', has_voted: false },
        { fayda_id: 'FAYDA002', full_name: 'Dawit Alemu', date_of_birth: '1995-05-15', has_voted: false },
        { fayda_id: 'FAYDA003', full_name: 'Tigist Tadesse', date_of_birth: '1988-12-20', has_voted: false }
    ];

    let createdVoters = 0;
    for (const voter of sampleVoters) {
        const [, created] = await Voter.findOrCreate({
            where: { fayda_id: voter.fayda_id },
            defaults: voter
        });
        if (created) createdVoters += 1;
    }
    console.log(`Demo voters checked (${createdVoters} newly inserted).`);

    // 4. Initial election status if table is empty
    const statusCount = await ElectionStatus.count();
    if (statusCount === 0) {
        await ElectionStatus.create({
            status: 'OPEN',
            updated_by: admin.id
        });
        console.log('Initialized election status as OPEN.');
    }

    // 5. Initial election settings if table is empty
    const settingsCount = await ElectionSetting.count();
    if (settingsCount === 0) {
        await ElectionSetting.create({
            title: '2026 General Election Simulation',
            description: 'Official demonstration ballot for testing secure voter verification, voting, and live tally visualization.',
            results_published: true,
            updated_by: admin.id
        });
        console.log('Initialized election settings.');
    }

    console.log('Seed completed safely.');
    process.exit(0);
};

runSeed().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
});
