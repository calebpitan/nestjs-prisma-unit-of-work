import { ConfigService } from '@nestjs/config'

import { Result, err, ok } from 'neverthrow'

import { Choose, Path } from '../types/path'
import { AppSettings } from './settings'

export class PresetsError extends Error {
    public readonly path: string

    constructor(message: string, path: string, options?: ErrorOptions) {
        super(message, options)
        this.path = path
    }
}

export function presets<P extends Path<AppSettings>>(
    config: ConfigService<AppSettings>,
    path: P,
): Result<Choose<AppSettings, P>, PresetsError> {
    const value = config.get<unknown>(path)

    if (typeof value === 'undefined') {
        return err(
            new PresetsError(`Configuration not found in AppSettings for path '${path}'`, path),
        )
    }

    return ok(value as Choose<AppSettings, P>)
}
