import express from 'express';
import cors from 'cors';
import * as dotenv from 'dotenv';
import { testConnection, default as sequelize } from './config/database';
import './models/index';
import routes from './routes/index';
import secondaryRoutes from './routes/secondary.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '500mb' }));
app.use(express.urlencoded({ extended: true, limit: '500mb' }));

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'VRSA Backend Running!',
        timestamp: new Date().toISOString()
    });
});

// All Routes
app.use('/users', routes);
app.use('/api', routes);
app.use('/api/secondary', secondaryRoutes);
// Server Start
const startServer = async (): Promise<void> => {
    try {
        await testConnection();
        await sequelize.sync({ alter: false });
        console.log('✅ All models synced successfully!');

        try {
            const [indexes] = await sequelize.query("SHOW INDEX FROM users_glledgermapping WHERE Key_name = 'users_glledgermapping_unique_key'");
            if (Array.isArray(indexes) && indexes.length > 0) {
                await sequelize.query('DROP INDEX users_glledgermapping_unique_key ON users_glledgermapping');
                console.log('✅ Removed old users_glledgermapping_unique_key index');
            }
        } catch (indexError) {
            console.warn('⚠️ Could not drop old ledger mapping unique index:', indexError);
        }

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
            console.log(`📊 Environment: ${process.env.NODE_ENV}`);
            console.log(`📡 Routes available at http://localhost:${PORT}/users`);
        });
    } catch (error) {
        console.error('❌ Server failed to start:', error);
        process.exit(1);
    }
};

startServer();