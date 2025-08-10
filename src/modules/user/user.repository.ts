import { Injectable } from '@nestjs/common'

import { ResultAsync, errAsync, okAsync } from 'neverthrow'
import { DataSourceError, DataSourceErrorType } from 'src/exceptions/repository.exception'
import { ExistsCompositeFactory } from 'src/factories/exist-composite.factory'
import { CreateUserDto } from 'src/generated/nestjs-dto/user/dto/create-user.dto'
import { User } from 'src/generated/nestjs-dto/user/entities/user.entity'
import { ExistsComposite } from 'src/interfaces/exists-composite.interface'
import { f } from 'src/utils/fns'
import { Hashed } from 'src/utils/security'

import { ContextService } from '../context/context.service'
import { UserEntity, UserID } from './entities/user.entity'

type ExistsK = 'email' | 'username'
type WithPassword<T extends object> = T & Record<'password', Hashed>
type FindAllOptions = Partial<{ limit: number; skip: number }>

@Injectable()
export class UserRepository {
    public static readonly model = 'User'
    public constructor(private readonly ctx: ContextService) {}

    public existsComposite(
        fields: Partial<Record<ExistsK, string>>,
    ): ResultAsync<ExistsComposite<ExistsK>, never> {
        const result = ResultAsync.fromSafePromise(
            this.ctx.session.user.findMany({
                where: {
                    OR: [
                        { email: { equals: fields.email } },
                        { username: { equals: fields.username } },
                    ],
                },
            }),
        ).andThen((existingUsers) => {
            let result: Set<ExistsK>
            const { email, username } = existingUsers[0] ?? { email: null, username: null }

            if (email === fields.email && username === fields.username) {
                result = new Set(['username', 'email'] as const)
            } else if (email === fields.email) {
                result = new Set(['email'] as const)
            } else if (username === fields.username) {
                result = new Set(['username'] as const)
            } else {
                result = new Set([])
            }

            return okAsync(ExistsCompositeFactory(fields, result))
        })

        return result
    }

    public create(data: WithPassword<CreateUserDto>): ResultAsync<UserEntity, DataSourceError> {
        const result = ResultAsync.fromPromise(
            this.ctx.session.user
                .create({
                    data: {
                        email: data.email,
                        firstName: data.firstName,
                        lastName: data.lastName,
                        password: data.password,
                        username: data.username,
                    },
                })
                .then((v) => UserEntity.fromModel(v)),
            (e) => {
                const message = e instanceof Error ? e.message : (e as string)
                return new DataSourceError(message, { model: UserRepository.model, from: e })
            },
        )

        return result
    }

    public find(pk: UserID): ResultAsync<UserEntity, DataSourceError> {
        const result = ResultAsync.fromSafePromise(
            this.ctx.session.user.findUnique({ where: { id: pk } }),
        ).andThen((user) => {
            if (!user) {
                return errAsync(
                    new DataSourceError(f`User with the ID ${pk} was not found`, {
                        model: UserRepository.model,
                        type: DataSourceErrorType.NO_RESULT_FOUND,
                    }),
                )
            }

            return okAsync(UserEntity.fromModel(user))
        })

        return result
    }

    public findall({ limit = 1000, skip = 0 }: FindAllOptions = {}): AsyncIterable<
        Array<UserEntity>,
        Array<UserEntity> | undefined,
        UserID
    > {
        let _cursor: UserID | null | undefined = undefined
        const take = limit + 1
        const transform = (users: User[]) => users.map((u) => UserEntity.fromModel(u))

        const iterator: AsyncIterator<Array<UserEntity>, Array<UserEntity> | undefined, UserID> = {
            next: async (...cursor) => {
                if (_cursor === null) {
                    return { value: [], done: true }
                }

                _cursor = cursor[0] ?? _cursor
                const users = await this.ctx.session.user.findMany({
                    cursor: typeof _cursor !== 'undefined' ? { id: _cursor } : undefined,
                    take: take,
                    skip: typeof _cursor === 'undefined' ? skip : 1,
                    orderBy: { id: 'asc' },
                })

                _cursor = users.at(-2)?.id ?? null

                if (users.length < take) {
                    return { value: transform(users), done: true }
                }

                return { value: transform(users.slice(0, -1)), done: false }
            },
        }

        return { [Symbol.asyncIterator]: () => iterator }
    }
}
