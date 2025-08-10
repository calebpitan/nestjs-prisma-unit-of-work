import { AsyncLocalStorage } from 'node:async_hooks'

import { Injectable } from '@nestjs/common'

import { Context } from './context.interface'

@Injectable()
export class ContextService {
    constructor(private readonly als: AsyncLocalStorage<Context>) {}

    private get context() {
        return this.als.getStore()
    }

    get session() {
        const ctx = this.context

        if (!ctx) {
            throw new Error(
                'Could not find a context to pick session from. \
                Ensure ContextInterceptor is used in your application as an APP_INTERCEPTOR',
            )
        }

        return ctx.session
    }
}
