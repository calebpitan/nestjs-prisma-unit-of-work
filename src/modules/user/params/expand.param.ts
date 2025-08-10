import { ApiProperty } from '@nestjs/swagger'

import { ToArray } from 'src/utils/transforms'

export type UserExpansions = keyof typeof UserExpansions
export const UserExpansions = {
    posts: 'posts',
} as const

export class UserExpandParam {
    @ApiProperty({
        enumName: 'UserExpansions',
        enum: UserExpansions,
        isArray: true,
        required: false,
    })
    @ToArray()
    expand: UserExpansions[] = []
}
