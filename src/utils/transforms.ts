import { Transform } from 'class-transformer'

export function ToArray(delimiter = ','): PropertyDecorator {
    return Transform((p) => {
        if (typeof p.value === 'string') return p.value.split(delimiter)
        return p.value as unknown
    })
}
