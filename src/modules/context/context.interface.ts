import { Prisma } from 'src/generated/prisma'

export interface Context {
    session: Prisma.TransactionClient
}
