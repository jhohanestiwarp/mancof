export type PayloadCatalogType = {
    listName: string;
    key?: string;
    pageNumber?: number;
    pageSize?: number;
    includeDefinition: boolean;
    filters?: {
        operations: filterOptionsType[]
    };
    useCache?: boolean;
    includeInactive: boolean;
}

export type filterOptionsType = {
    field: string;
    operator: string;
    value: string;
}

export type CatalogResponseType = {
    items: any[];
    pageNumber: number;
    totalPages: number;
    totalCount: number;
    definitions: any[];
    hasPreviousPage: boolean;
    hasNextPage: boolean;
}