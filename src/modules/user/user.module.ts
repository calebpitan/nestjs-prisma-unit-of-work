import { Module } from '@nestjs/common'

import { UserController } from './user.controller'
import { UserQueryFacade } from './user.query'
import { UserRepository } from './user.repository'
import { UserService } from './user.service'

@Module({
    controllers: [UserController],
    providers: [UserService, UserRepository, UserQueryFacade],
    exports: [UserService, UserRepository],
})
export class UserModule {}
