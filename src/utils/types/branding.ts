export interface Flavoring<FlavorT> {
    readonly __type?: FlavorT
}

export type Flavor<T, FlavorT> = T & Flavoring<FlavorT>

export interface Branding<BrandB> {
    readonly __brand: BrandB
}

export type Brand<T, BrandB> = T & Branding<BrandB>
