-- SQLBook: Code

insert into
    "cancellation_type" (
        "deleted_at",
        "detail",
        "id",
        "is_active",
        "processed_at",
        "processed_by",
        "type",
        "type_tax_receipt_type"
    )
values (
        NULL,
        'Anulación total',
        DEFAULT,
        true,
        '2023-09-29 13:19:18.214502',
        'system',
        1,
        ARRAY ['34']
    ), (
        NULL,
        'Corrección montos',
        DEFAULT,
        true,
        '2023-09-29 13:19:18.214502',
        'system',
        2,
        ARRAY ['34']
    ), (
        NULL,
        'Corrección texto',
        DEFAULT,
        true,
        '2023-09-29 13:19:18.214502',
        'system',
        3,
        ARRAY ['34']
    ), (
        NULL,
        'Reemplazo NCF emitido en contingencia',
        DEFAULT,
        true,
        '2023-09-29 13:19:18.214502',
        'system',
        4,
        DEFAULT
    ), (
        NULL,
        ' Referenciar Factura de Consumo Electrónica',
        DEFAULT,
        true,
        '2023-09-29 13:19:18.214502',
        'system',
        5,
        ARRAY ['31']
    )