import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { BadRequestException, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.setGlobalPrefix('api');

    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
            exceptionFactory: (errors) => {
                return new BadRequestException({
                    error: {
                        code: 'VALIDATION_ERROR',
                        message: 'Ошибка валидации полей',
                        details: errors.map((e) => ({
                            field: e.property,
                            constraints: e.constraints,
                        })),
                    },
                });
            },
        }),
    );

    const config = new DocumentBuilder()
        .setTitle('Bitrix Tasks API')
        .setDescription('Прокси-сервис для работы с задачами Bitrix24')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);

    const port = process.env.PORT ?? 5000;

    await app.listen(port);
    
    console.log(`🚀 Server is running on http://localhost:${port}`);
}
bootstrap();
