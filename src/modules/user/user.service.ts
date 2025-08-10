import {
    ConflictException,
    Injectable,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common'

import { ResultAsync, errAsync } from 'neverthrow'
import { DataSourceErrorType } from 'src/exceptions/repository.exception'
import { CreateUserDto } from 'src/generated/nestjs-dto/user/dto/create-user.dto'
import { evaluate, f, never } from 'src/utils/fns'
import { Password } from 'src/utils/security'

import { UserReadEntity } from './entities/user-read.entity'
import { UserID } from './entities/user.entity'
import { UserRepository } from './user.repository'

@Injectable()
export class UserService {
    public constructor(private readonly repo: UserRepository) {}

    public createUser(
        payload: CreateUserDto,
    ): ResultAsync<UserReadEntity, ConflictException | InternalServerErrorException> {
        const result = ResultAsync.combine([
            ResultAsync.fromSafePromise(Password.hash(payload.password)),
            this.repo.existsComposite({
                email: payload.email,
                username: payload.username,
            }),
        ]).andThen(([hashedPassword, existsComposite]) => {
            if (existsComposite.exists(['email', 'username'])) {
                let message: string

                if (existsComposite.exists('username')) {
                    message = f`User with the username ${payload.username} already exists`
                } else if (existsComposite.exists('email')) {
                    message = f`User with the email ${payload.email} already exists`
                } else {
                    never(never.never, 'Oh, no! This should never happen.')
                }

                return errAsync(new ConflictException(message))
            }

            const result = this.repo.create({
                email: payload.email,
                firstName: payload.firstName,
                lastName: payload.lastName,
                password: hashedPassword,
                username: payload.username,
            })

            return result
                .map((v) => UserReadEntity.fromEntity(v))
                .mapErr((e) => {
                    if (e.type === DataSourceErrorType.INTEGRITY) {
                        return new ConflictException(e.message, { cause: e })
                    }
                    return new InternalServerErrorException(e.message, { cause: e })
                })
        })

        return result
    }

    public findUserByID(
        id: UserID,
    ): ResultAsync<UserReadEntity, NotFoundException | InternalServerErrorException> {
        const result = this.repo
            .find(id)
            .map((v) => UserReadEntity.fromEntity(v))
            .mapErr((e) => {
                if (e.type === DataSourceErrorType.NO_RESULT_FOUND) {
                    return new NotFoundException(e.message, { cause: e })
                }
                return new InternalServerErrorException(e.message, { cause: e })
            })

        return result
    }

    public findAllUsers(): ResultAsync<UserReadEntity[], never> {
        const it = this.repo.findall()[Symbol.asyncIterator]()
        return ResultAsync.fromSafePromise(
            evaluate(async () => {
                const acc: UserReadEntity[] = []
                while (true) {
                    const res = await it.next()

                    acc.push(...res.value!.map((v) => UserReadEntity.fromEntity(v)))

                    if (res.done) {
                        break
                    }
                }

                return acc
            }),
        )
    }
}
