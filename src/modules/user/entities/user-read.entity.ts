import { plainToInstance } from 'class-transformer'
import { User } from 'src/generated/nestjs-dto/user/entities/user.entity'

import { NamesObject, UserEntity, UserID } from './user.entity'

export class UserReadEntity {
    id: UserID
    email: string
    names: NamesObject
    username: string

    static fromEntity(user: UserEntity): UserReadEntity {
        return plainToInstance(UserReadEntity, {
            id: user.id,
            email: user.email,
            names: user.names,
            username: user.username,
        })
    }

    static fromModel(user: User) {
        return plainToInstance(UserEntity, {
            id: user.id,
            email: user.email,
            password: user.password,
            username: user.username,
            names: { first: user.firstName, last: user.lastName },
        })
    }
}
