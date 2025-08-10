import { Injectable } from '@nestjs/common'

import { ContextService } from './modules/context/context.service'

@Injectable()
export class AppService {
    public constructor(private readonly ctx: ContextService) {}

    getHello(): string {
        return 'Hello World!'
    }
}
