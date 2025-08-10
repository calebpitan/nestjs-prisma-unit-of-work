import { IntersectionType } from '@nestjs/swagger'

import { UserExpandParam } from './expand.param'

export class UserQueryParams extends IntersectionType(UserExpandParam) {}
