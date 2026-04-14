import { DataSource } from "typeorm";
import { config } from "dotenv";

config();

const requiredEnvs = [
    "DATABASE_HOSTNAME",
    "DATABASE_PORT",
    "DATABASE_USERNAME",
    "DATABASE_PASSWORD",
    "DATABASE_NAME",
];

for (const env of requiredEnvs) {
    if (!process.env[env]) {
        throw new Error(
            `CRITICAL ERROR: '${env}' is missing in your .env file!`,
        );
    }
}

export default new DataSource({
    type: "postgres",
    host: process.env.DATABASE_HOSTNAME,
    port: Number(process.env.DATABASE_PORT),
    username: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    entities: ["src/**/*.entity{.ts,.js}"],
    migrations: ["src/database/migrations/*{.ts,.js}"],
    synchronize: false,
});
