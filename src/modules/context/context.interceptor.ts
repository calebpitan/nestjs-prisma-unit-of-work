import { AsyncLocalStorage } from 'node:async_hooks'

import { CallHandler, ExecutionContext, Injectable, Logger } from '@nestjs/common'
import { NestInterceptor } from '@nestjs/common'

import { Observable, from, lastValueFrom, tap } from 'rxjs'
import { f } from 'src/utils/fns'

import { PrismaService } from '../prisma/prisma.service'
import { Context } from './context.interface'

@Injectable()
export class ContextInterceptor implements NestInterceptor {
    private readonly logger = new Logger(ContextInterceptor.name)
    public constructor(
        private readonly als: AsyncLocalStorage<Context>,
        private readonly prisma: PrismaService,
    ) {}

    intercept(
        context: ExecutionContext,
        next: CallHandler<Record<string, unknown>>,
    ): Observable<Record<string, unknown>> {
        this.logger.log('Incoming intercepted request')

        const result = from(
            // ensure every request runs within a prisma transaction as a single unit of work
            this.prisma.$transaction(async (tx) => {
                const context: Context = { session: tx }
                const result = await this.als.run(context, () => lastValueFrom(next.handle()))

                return result
            }),
        )

        return result.pipe(tap((v) => this.logger.log(f`Request response object ${v}`)))
    }
}
