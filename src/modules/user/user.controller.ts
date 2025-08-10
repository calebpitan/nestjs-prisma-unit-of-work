import { Body, Controller, Get, Param, Post } from '@nestjs/common'

import { Identifier } from 'src/dto/identifier.dto'
import { CreateUserDto } from 'src/generated/nestjs-dto/user/dto/create-user.dto'

import { UserReadEntity } from './entities/user-read.entity'
import { UserID } from './entities/user.entity'
import { UserService } from './user.service'

@Controller('users')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Post()
    async createUser(@Body() body: CreateUserDto): Promise<UserReadEntity> {
        const result = await this.userService.createUser(body)

        if (result.isErr()) {
            throw result.error
        }

        return result.value
    }

    @Get(':id')
    async findUserByID(@Param() { id }: Identifier<UserID>): Promise<UserReadEntity> {
        const result = await this.userService.findUserByID(id)

        if (result.isErr()) {
            throw result.error
        }

        return result.value
    }

    @Get()
    async findAllUsers(): Promise<UserReadEntity[]> {
        const result = await this.userService.findAllUsers()

        if (result.isOk()) {
            return result.value
        }

        return []
    }
}
