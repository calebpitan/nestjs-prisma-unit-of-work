import bcrypt from 'bcrypt'

import { Brand } from './types/branding'

export type Hashed = Brand<string, 'hashed'>

export const Password = {
    compare: async (hashed: Hashed, plain: string): Promise<boolean> => {
        return await bcrypt.compare(plain, hashed)
    },
    hash: async (plain: string): Promise<Hashed> => {
        return (await bcrypt.hash(plain, 10)) as Hashed
    },
}
