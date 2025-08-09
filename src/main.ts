import "dotenv/config";
import { NestFactory, Reflector } from "@nestjs/core";
import { ClassSerializerInterceptor, Logger } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { useContainer } from "class-validator";
import { AppModule } from "./app.module";

const logger = new Logger();

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    app.enableCors();
    useContainer(app.select(AppModule), { fallbackOnErrors: true });
    const config = new DocumentBuilder()
        .setTitle("ERP")
        .setDescription("ERP REST API")
        .setVersion("1.0")
        .addBearerAuth({
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
            name: "Authorization",
            description: "Enter JWT token",
            in: "header",
        })
        .build();
    const document = SwaggerModule.createDocument(app, config);
    app.useGlobalInterceptors(
        new ClassSerializerInterceptor(app.get(Reflector)),
    );
    SwaggerModule.setup("docs", app, document);
    await app.listen(process.env.PORT || 3000, '0.0.0.0');
    logger.log("server started on port ", process.env.PORT);
}

bootstrap();