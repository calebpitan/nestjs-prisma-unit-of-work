import { INestApplication, Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import { Prisma, PrismaClient } from 'src/generated/prisma'
import { presets } from 'src/utils/config/presets'
import { AppSettings } from 'src/utils/config/settings'

@Injectable()
export class PrismaService
    extends PrismaClient<Prisma.PrismaClientOptions, 'query' | 'beforeExit'>
    implements OnModuleInit, OnModuleDestroy
{
    private readonly logger = new Logger(PrismaService.name)
    private readonly logPrismaQueries: boolean = false

    public constructor(private readonly configService: ConfigService<AppSettings>) {
        const dbUrl = presets(configService, 'databaseUrl')._unsafeUnwrap()
        const connectionPoolLimit = presets(configService, 'connectionPoolLimit').unwrapOr(0)
        const url = `${dbUrl}${connectionPoolLimit ? `?connection_limit=${connectionPoolLimit}` : ''}`

        super({
            log: [
                { emit: 'event', level: 'query' },
                { emit: 'stdout', level: 'error' },
                { emit: 'stdout', level: 'info' },
                { emit: 'stdout', level: 'warn' },
            ],
            datasources: {
                db: {
                    url,
                },
            },
        })

        this.logPrismaQueries = presets(configService, 'logPrismaQueries').unwrapOr(false)
    }

    public async onModuleInit(): Promise<void> {
        if (this.logPrismaQueries) {
            this.$on('query', (e) => {
                this.logger.log({
                    query: e.query,
                    duration: e.duration.toString().concat('ms'),
                })
            })
        }
        await this.$connect().then(() => this.logger.log(`Prisma connected ✅`))
    }

    public async onModuleDestroy() {
        await this.$disconnect().then(() => this.logger.log(`Prisma disconnected 🚫`))
    }

    public enableShutdownHooks(app: INestApplication): void {
        // eslint-disable-next-line @typescript-eslint/no-misused-promises
        this.$on('beforeExit', async () => {
            await app.close()
        })
    }
}
