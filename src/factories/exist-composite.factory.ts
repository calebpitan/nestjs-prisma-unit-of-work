import { ExistsComposite } from 'src/interfaces/exists-composite.interface'

/**
 * A factory function to create an {@link ExistsComposite} object from the fields and result set
 *
 * @param fields The fields passed to the composite check
 * @param result The resulting set of keys at least a record was found to exist by
 * @returns An object that implements the {@link ExistsComposite} interface
 */
export function ExistsCompositeFactory<K extends string>(
    fields: Partial<Record<K, unknown>>,
    result: Set<K>,
): ExistsComposite<K> {
    return {
        exists(key?: K | Array<K>): boolean {
            if (!key) {
                return Object.keys(fields).every((k) => result.has(k as K))
            }

            if (Array.isArray(key)) {
                return key.some((k) => result.has(k))
            }

            return result.has(key)
        },
    }
}
