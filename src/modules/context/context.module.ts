import { AsyncLocalStorage } from 'node:async_hooks'

import { Global, Module, Scope } from '@nestjs/common'

import { PrismaModule } from '../prisma/prisma.module'
import { ContextInterceptor } from './context.interceptor'
import { Context } from './context.interface'
import { ContextService } from './context.service'

@Global()
@Module({
    imports: [PrismaModule],
    providers: [
        ContextService,
        ContextInterceptor,
        {
            provide: AsyncLocalStorage,
            useValue: new AsyncLocalStorage<Context>(),
            scope: Scope.REQUEST,
        },
    ],
    exports: [ContextInterceptor, ContextService, AsyncLocalStorage],
})
export class ContextModule {}
