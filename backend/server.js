const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { sequelize, testConnection, ensureAuxiliaryTables } = require('./src/config/database');
const { getJwtSecret } = require('./src/utils/generateToken');
const errorHandler = require('./src/middleware/errorHandler');

// Import routes
const voterRoutes = require('./src/routes/voterRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const resultsRoutes = require('./src/routes/resultsRoutes');

// Register models and associations
require('./src/models');

const app = express();

// Security headers
app.use(helmet());

// Single clean CORS configuration driven by env + localhost dev origins
const envOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

const isDev = process.env.NODE_ENV !== 'production';

app.use(cors({
    origin(origin, callback) {
        // Allow server-to-server / Postman / curl requests with no Origin header
        if (!origin) return callback(null, true);

        if (envOrigins.includes(origin)) {
            return callback(null, true);
        }

        if (
            isDev &&
            /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
        ) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Safe body parsing limits
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Health check
app.get('/api/health', async (req, res) => {
    let dbStatus = 'disconnected';
    try {
        await sequelize.query('SELECT 1');
        dbStatus = 'connected';
    } catch {
        dbStatus = 'disconnected';
    }

    res.status(dbStatus === 'connected' ? 200 : 503).json({
        success: dbStatus === 'connected',
        status: dbStatus === 'connected' ? 'OK' : 'DEGRADED',
        database: dbStatus,
        message: 'Election System API is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes
app.use('/api/voters', voterRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/results', resultsRoutes);

// 404 handler (MUST come before errorHandler)
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Centralized error handler
app.use(errorHandler);

const PORT = parseInt(process.env.PORT || '5000', 10);

const startServer = async () => {
    try {
        // Fail fast if JWT_SECRET is missing or too short
        getJwtSecret();

        const connected = await testConnection();
        if (!connected) {
            console.error('Server startup aborted because the database is unavailable.');
            process.exit(1);
        }

        // Safely create only additive new tables (never alters/drops existing tables or data)
        await ensureAuxiliaryTables();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`API available at http://localhost:${PORT}/api`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
