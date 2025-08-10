import { Prisma } from 'src/generated/prisma'

/**
 * @enum
 */
export const PrismaErrorCode = {
    UNREACHABLE: 'P1001',
    UNMATCHED_CONDITION: 'P2001',
    UNMATCHED_PRECONDITION: 'P2025',
    UNIQUE_CONSTRAINT_VIOLATION: 'P2002',
} as const

/**
 * @enum
 */
export const DataSourceErrorType = {
    NO_RESULT_FOUND: 'NO_RESULT_FOUND',
    INTEGRITY: 'INTEGRITY',
    UNKNOWN: 'UNKNOWN',
} as const

export type DataSourceErrorType = keyof typeof DataSourceErrorType

export interface DataSourceErrorInfo {
    model: string
    type?: DataSourceErrorType
    from?: unknown
}

export class DataSourceError extends Error {
    public info: DataSourceErrorInfo
    public type: DataSourceErrorType

    public constructor(message: string, info: DataSourceErrorInfo, options?: ErrorOptions) {
        super(message, options)

        this.info = info

        this.mapError(info.from)
    }

    private mapError(e: unknown) {
        if (e instanceof Prisma.PrismaClientKnownRequestError) {
            this.mapErrorFromPrisamCKRError(e)
        }

        this.type = this.info.type ?? DataSourceErrorType.UNKNOWN
    }

    private mapErrorFromPrisamCKRError(e: Prisma.PrismaClientKnownRequestError) {
        this.cause = e
        switch (e.code) {
            case PrismaErrorCode.UNMATCHED_PRECONDITION:
                this.type = DataSourceErrorType.NO_RESULT_FOUND
                break
            case PrismaErrorCode.UNIQUE_CONSTRAINT_VIOLATION:
                this.type = DataSourceErrorType.INTEGRITY
                break
            default:
                this.type = DataSourceErrorType.UNKNOWN
        }
    }
}
