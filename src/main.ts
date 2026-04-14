import { NestFactory, Reflector } from "@nestjs/core";
import { ClassSerializerInterceptor, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { WINSTON_MODULE_NEST_PROVIDER } from "nest-winston";
import helmet from "helmet";
import compression from "compression";
import basicAuth from "express-basic-auth";

import { AppModule } from "./app.module";
import { TransformInterceptor } from "./common/interceptors/transform.interceptor";
import { GlobalExceptionFilter } from "./common/filters/global-exception.filter";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    const configService = app.get(ConfigService);

    app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

    app.use(helmet({ crossOriginResourcePolicy: false }));
    app.use(compression());

    const corsOriginsString = configService.get<string>("CORS_ORIGINS");
    const allowedOrigins = corsOriginsString
        ? corsOriginsString.split(",")
        : ["http://localhost:3000"];

    app.enableCors({
        origin: allowedOrigins,
        methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
        credentials: true,
    });

    app.useGlobalInterceptors(
        new ClassSerializerInterceptor(app.get(Reflector)),
        new TransformInterceptor(),
    );

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );

    app.useGlobalFilters(new GlobalExceptionFilter());

    app.use(
        ["/api/docs", "/api/docs-json"],
        basicAuth({
            challenge: true,
            users: {
                [configService.get<string>("SWAGGER_USER") || "admin"]:
                    configService.get<string>("SWAGGER_PASSWORD") || "123",
            },
        }),
    );

    const swaggerConfig = new DocumentBuilder()
        .setTitle("Social Media API")
        .setDescription(
            "The official API documentation for our Social Media App.",
        )
        .setVersion("1.0")
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup("api/docs", app, document);

    const port = configService.get<number>("PORT") || 3000;
    await app.listen(port);
}

bootstrap().catch((err) => {
    console.error("Error during starting the application", err);
});
