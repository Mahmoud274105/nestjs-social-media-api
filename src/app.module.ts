import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CacheModule } from "@nestjs/cache-manager";
import { ThrottlerModule, ThrottlerGuard } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { ServeStaticModule } from "@nestjs/serve-static";
import {
    WinstonModule,
    utilities as nestWinstonModuleUtilities,
} from "nest-winston";
import * as winston from "winston";
import "winston-daily-rotate-file";
import * as Joi from "joi";
import { join } from "path";

import { UsersModule } from "./users/users.module";
import { PostsModule } from "./posts/posts.module";
import { AuthModule } from "./auth/auth.module";
import { VotesModule } from "./votes/votes.module";
import { LoggerMiddleware } from "./common/middlewares/logger.middleware";
@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            validationSchema: Joi.object({
                PORT: Joi.number().default(3000),
                DATABASE_HOSTNAME: Joi.string().required(),
                DATABASE_PORT: Joi.number().default(5432),
                DATABASE_USERNAME: Joi.string().required(),
                DATABASE_PASSWORD: Joi.string().required(),
                DATABASE_NAME: Joi.string().required(),
                JWT_SECRET: Joi.string().required(),
                BCRYPT_SALT_ROUNDS: Joi.number().default(10),
                CACHE_TTL_MS: Joi.number().default(60000),
                CORS_ORIGINS: Joi.string().required(),
                SWAGGER_USER: Joi.string().required(),
                SWAGGER_PASSWORD: Joi.string().required(),
                THROTTLE_TTL_MS: Joi.number().default(60000),
                THROTTLE_LIMIT: Joi.number().default(100),
            }),
        }),

        WinstonModule.forRoot({
            transports: [
                new winston.transports.Console({
                    format: winston.format.combine(
                        winston.format.timestamp(),
                        nestWinstonModuleUtilities.format.nestLike(
                            "SocialApp",
                            {
                                colors: true,
                                prettyPrint: true,
                            },
                        ),
                    ),
                }),
                new winston.transports.DailyRotateFile({
                    dirname: "logs/errors",
                    filename: "%DATE%-error.log",
                    datePattern: "YYYY-MM-DD",
                    level: "error",
                    maxFiles: "14d",
                    format: winston.format.combine(
                        winston.format.timestamp(),
                        winston.format.json(),
                    ),
                }),
                new winston.transports.DailyRotateFile({
                    dirname: "logs/application",
                    filename: "%DATE%-combined.log",
                    datePattern: "YYYY-MM-DD",
                    maxFiles: "14d",
                    format: winston.format.combine(
                        winston.format.timestamp(),
                        winston.format.json(),
                    ),
                }),
            ],
        }),

        CacheModule.register({
            isGlobal: true,
            ttl: 60000,
            max: 100,
        }),

        ThrottlerModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => [
                {
                    ttl: configService.get<number>("THROTTLE_TTL_MS", 60000),
                    limit: configService.get<number>("THROTTLE_LIMIT", 100),
                },
            ],
        }),

        TypeOrmModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                type: "postgres",
                host: config.get<string>("DATABASE_HOSTNAME"),
                port: config.get<number>("DATABASE_PORT"),
                username: config.get<string>("DATABASE_USERNAME"),
                password: config.get<string>("DATABASE_PASSWORD"),
                database: config.get<string>("DATABASE_NAME"),
                autoLoadEntities: true,
                synchronize: false,
            }),
        }),

        ServeStaticModule.forRoot({
            rootPath: join(process.cwd(), "uploads"),
            serveRoot: "/uploads",
        }),

        UsersModule,
        PostsModule,
        AuthModule,
        VotesModule,
    ],
    providers: [
        {
            provide: APP_GUARD,
            useClass: ThrottlerGuard,
        },
    ],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer.apply(LoggerMiddleware).forRoutes("*");
    }
}
