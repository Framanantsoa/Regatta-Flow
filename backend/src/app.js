import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { AppError } from './utils/apiResponse.js';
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

const allowedOrigins = (process.env['CORS_ORIGIN']
 ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  
// CORS configurations
const corsOptions = {
    origin(origin, callback) {
        if(!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(
            new AppError('Origin not allowed by CORS', 403, { origin }),
        );
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
};

const app = express();

app.use(cors(corsOptions));
app.use(express.json());

// Route preffixes
app.use("/api/health", healthRouter);
app.use("/api/ports", portRouter);
app.use("/api/points", pointRouter);
app.use("/api/seasons", seasonRouter);
app.use("/api/stages", stageRouter);
app.use('/api/crews', crewRouter);
app.use('/api/rankings', standingRouter);
app.use('/api/chat', chatRouter);
app.use('/api/stats', statRouter);

app.use(errorMiddleware);

export { app };
