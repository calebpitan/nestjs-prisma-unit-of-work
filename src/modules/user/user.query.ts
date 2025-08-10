import { Injectable } from '@nestjs/common'

import { ContextService } from '../context/context.service'
import { UserID } from './entities/user.entity'

@Injectable()
export class UserQueryFacade {
    public constructor(private readonly ctx: ContextService) {}

    public findUserByID(id: UserID) {
        return id
    }
}
