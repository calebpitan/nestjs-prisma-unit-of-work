function fmtValue(value: unknown) {
    switch (typeof value) {
        case 'string':
            return value
        case 'number':
            return value.toString()
        case 'bigint':
            return value.toString()
        case 'boolean':
            return value + ''
        case 'symbol':
            return value.toString()
        case 'undefined':
            return ''
        case 'object':
            return JSON.stringify(value, null, 2)
        case 'function':
            return value.toString()
    }
}

export function f(strings: TemplateStringsArray, ...values: Array<unknown>) {
    let buffer = ''
    for (let i = 0; i < Math.max(strings.length, values.length); i++) {
        const string = strings[i] ?? ''
        const value = fmtValue(values[i])

        buffer += value !== '' ? string.concat('"', value, '"') : string
    }

    return buffer
}

export function never(v: never, msg: string): never {
    throw new Error(msg)
}

never.never = Symbol('never') as never

export function isFn(v: unknown): v is (...args: unknown[]) => unknown {
    return typeof v === 'function'
}

export function isPromiseLike<T = unknown>(v: unknown): v is PromiseLike<T> {
    return typeof v === 'object' && v !== null && 'then' in v && isFn(v.then)
}

export function evaluate<R>(fn: () => R): R {
    return fn()
}
