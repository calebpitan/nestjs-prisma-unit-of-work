import { join } from 'node:path'

import { Module, Scope } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { APP_INTERCEPTOR } from '@nestjs/core'
import { ServeStaticModule } from '@nestjs/serve-static'

import { AppController } from './app.controller'
import { AppService } from './app.service'
import { ContextInterceptor } from './modules/context/context.interceptor'
import { ContextModule } from './modules/context/context.module'
import { PrismaModule } from './modules/prisma/prisma.module'
import { UserModule } from './modules/user/user.module'
import { appSettingsFactory } from './utils/config/settings'

@Module({
    imports: [
        ConfigModule.forRoot({
            load: [appSettingsFactory],
            isGlobal: true,
            expandVariables: true,
        }),
        ServeStaticModule.forRoot({
            rootPath: join(
                __dirname,
                '..',
                process.env.NODE_ENV === 'production' ? 'dist' : 'src',
                '.static',
            ),
            serveRoot: '/',
        }),
        ContextModule,
        PrismaModule,
        UserModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        {
            provide: APP_INTERCEPTOR,
            scope: Scope.REQUEST,
            useClass: ContextInterceptor,
        },
    ],
})
export class AppModule {}
