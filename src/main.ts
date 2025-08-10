import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

import { AppModule } from './app.module'

async function bootstrap() {
    const app = await NestFactory.create(AppModule, { bufferLogs: true })

    app.enableShutdownHooks()

    const config = new DocumentBuilder()
        .setTitle('NestJS + Prisma Unit of Work')
        .setDescription(
            'An example application to demonstrate the unit of work pattern with NestJS + Prisma',
        )
        .setVersion('1.0')
        .addServer('/', 'default')
        .addBearerAuth()
        .addOAuth2({
            type: 'oauth2',
            flows: {
                password: {
                    scopes: {},
                    refreshUrl: '/users/login',
                    tokenUrl: '/users/login',
                },
            },
        })
        .build()

    const document = SwaggerModule.createDocument(app, config)
    document.openapi = '3.1.1'

    SwaggerModule.setup('/api/docs', app, document, {
        useGlobalPrefix: true,
        jsonDocumentUrl: 'api-json',
        yamlDocumentUrl: 'api-yaml',
        customCssUrl: '/assets/docs.css',
        customSiteTitle: 'NestJS + Prisma Unit of Work Sample | Swagger UI',
        swaggerOptions: {
            displayRequestDuration: true,
            filter: true,
            persistAuthorization: true,
            syntaxHighlight: { theme: 'nord' },
        },
    })

    await app.listen(process.env.PORT ?? 3000)
}
// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap()
