import { Expose, plainToInstance } from 'class-transformer'
import { IsBoolean, IsNumber, IsOptional, IsUrl, validateSync } from 'class-validator'

export class AppSettings {
    @Expose({ name: 'DATABASE_URL' })
    @IsUrl({ protocols: ['postgresql'], require_tld: false })
    public databaseUrl: string

    @Expose({ name: 'CONNECTION_POOL_LIMIT' })
    @IsOptional()
    @IsNumber()
    public connectionPoolLimit: number = 0

    @Expose({ name: 'LOG_PRISMA_QUERIES' })
    @IsOptional()
    @IsBoolean()
    public logPrismaQueries: boolean = false
}

export function appSettingsFactory(): AppSettings {
    const rawSettings = plainToInstance(AppSettings, process.env, {
        excludeExtraneousValues: true,
        enableImplicitConversion: true,
        exposeUnsetFields: false,
        exposeDefaultValues: true,
    })

    const errors = validateSync(rawSettings, { whitelist: true, stopAtFirstError: true })

    if (errors.length > 0) {
        throw new Error(errors.toString())
    }

    return rawSettings
}
