import { IsNotEmpty, IsString } from 'class-validator'

export class Identifier<I> {
    @IsString()
    @IsNotEmpty()
    id: I
}
