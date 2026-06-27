const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { testConnection } = require('./src/config/database');
const { sequelize } = require('./src/config/database');
const errorHandler = require('./src/middleware/errorHandler');

// Import routes
const voterRoutes = require('./src/routes/voterRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const resultsRoutes = require('./src/routes/resultsRoutes');

// Import models to ensure they're registered
require('./src/models');

const app = express();

// Middleware
app.use(helmet());
// app.use(cors({
//     origin: 'http://localhost:3000',
//     credentials: true
// }));
app.use(cors({
    origin: [
        'http://localhost:3000', 
        'http://localhost:5173', 
        'http://localhost:5174', 
        'http://localhost:5175', 
        'http://localhost:5176',  // Add your current port
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5176'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// For development only - allows all localhost ports
app.use(cors({
    origin: function(origin, callback) {
        // Allow all localhost origins with any port
        if (!origin || origin.startsWith('http://localhost:')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'Election System API is running',
        timestamp: new Date().toISOString()
    });
});

// API Routes
app.use('/api/voters', voterRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/results', resultsRoutes);

// Error handling middleware
app.use(errorHandler);

// 404 handler - Fix the wildcard syntax
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
});

// Database connection and server start
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Test database connection
        await testConnection();
        
        // Sync database (in development)
        if (process.env.NODE_ENV === 'development') {
            await sequelize.sync({ alter: true });
            console.log('Database synced');
        }
        
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Environment: ${process.env.NODE_ENV}`);
            console.log(`API available at http://localhost:${PORT}/api`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();