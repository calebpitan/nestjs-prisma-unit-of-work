import { Type, plainToInstance } from 'class-transformer'
import { User } from 'src/generated/nestjs-dto/user/entities/user.entity'
import { type Hashed, Password } from 'src/utils/security'
import type { Flavor } from 'src/utils/types/branding'

type TimestampKeys = 'createdAt' | 'updatedAt' | 'deletedAt'
export type UserID = Flavor<string, 'User'>

export class NamesObject {
    first: string
    last: string
    other: string = ''
}

export class UserEntity {
    @Type(() => String)
    id: UserID
    email: string
    names: NamesObject
    @Type(() => String)
    password: Hashed
    username: string

    comparePassword(password: string): Promise<boolean> {
        return Password.compare(this.password, password)
    }

    toModel(): Omit<User, TimestampKeys> {
        return {
            id: this.id,
            email: this.email,
            firstName: this.names.first,
            lastName: this.names.last,
            password: this.password,
            username: this.username,
        }
    }

    static fromModel(user: User): UserEntity {
        return plainToInstance(UserEntity, {
            id: user.id,
            email: user.email,
            password: user.password,
            username: user.username,
            names: { first: user.firstName, last: user.lastName },
        })
    }
}
