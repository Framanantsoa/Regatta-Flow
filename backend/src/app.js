import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { errorMiddleware } from './middlewares/errorMiddleware.js';
import healthRouter from './routes/health.route.js';
import portRouter from './routes/port.route.js';
import seasonRouter from './routes/season.route.js';
import pointRouter from './routes/point.route.js';
import stageRouter from './routes/stage.route.js';
import crewRouter from './routes/crew.route.js';
import standingRouter from './routes/standing.route.js';
import chatRouter from './routes/chat.route.js';
import statRouter from './routes/stat.route.js';

const allowedOrigins = (
    process.env['CORS_ORIGIN'] ??
    'http://localhost:5173,http://localhost:5100,http://regatta.local:5100'
)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

const corsOptions = {
    origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
};

const app = express();

app.use(cors(corsOptions));
app.options('/{*path}', cors(corsOptions));
app.use(express.json());

// Route preffixes
app.use("/health", healthRouter);
app.use("/ports", portRouter);
app.use("/points", pointRouter);
app.use("/seasons", seasonRouter);
app.use("/stages", stageRouter);
app.use('/crews', crewRouter);
app.use('/rankings', standingRouter);
app.use('/chat', chatRouter);
app.use('/stats', statRouter);

app.use(errorMiddleware);

export { app };
