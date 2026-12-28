import { app } from './app.js';
import db from '../config/database.js';
import { initJobs } from './jobs/index.js';
import 'dotenv/config';

const PORT = process.env.PORT || 3000;

async function bootstrap() {
    await db.authenticate();
    await initJobs();

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

bootstrap().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
});
