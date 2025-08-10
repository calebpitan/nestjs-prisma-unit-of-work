export interface ExistsComposite<K extends string> {
    /**
     * Checks that at least a record exists by all fields
     * @returns boolean
     */
    exists(): boolean
    /**
     * Check that at least a record exits by any of the fields of choice
     * @param or The fields of choice
     * @returns boolean
     */
    exists(or: Array<K>): boolean
    /**
     * Checks that at least a record exists by the field of choice
     * @param eq The field of choice
     * @returns boolean
     */
    exists(eq: K): boolean
}
