import { Sequelize } from 'sequelize';
import 'dotenv/config';

const useSsl =
    process.env.DB_SSL === 'true' ||
    process.env.NODE_ENV === 'production';

const caCert = process.env.DB_CA_CERT
    ? process.env.DB_CA_CERT.replace(/\\n/g, '\n')
    : undefined;

const db = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 4000,
        dialect: 'mysql',
        logging: false,
        dialectOptions: useSsl
            ? {
                ssl: {
                    minVersion: 'TLSv1.2',
                    rejectUnauthorized: true,
                    ...(caCert ? { ca: caCert } : {}),
                },
            }
            : {},
    }
);

export default db;
