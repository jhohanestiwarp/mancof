export * from './transport';
export * from './event-rpc';

const EVENT_LOCAL = process.env.EVENT_LOCAL === 'true';
const MQ_LOCAL = (process.env.MQ_APPLICATION_NAME) ?  "__" + process.env.MQ_APPLICATION_NAME.split("-")[process.env.MQ_APPLICATION_NAME.split("-").length - 1] : "";

export const CONSTANT_PARAMETER = {
  ITBIS: "ITBIS",
  SEQUENTIAL_THRESHOLD: "SEQUENTIAL_THRESHOLD"
};

export const SWAGGER_TOKEN_NAME = "isswagger";

export const DGII_LIMIT_DOC_REQUIRED = 250000.00;

export const CONSTANT_ERRORS = {

  SOME_ELECTRONIC_SPECIAL_REGIMES_ARE_INVALID: "Los comprobantes de Reg\u00eDmenes Especiales Electr\u00f3nico solo soportan declaraci\u00f3n de facturaci\u00f3n exenta",
  SOME_ELECTRONIC_EXPORT_VOUCHER_ARE_INVALID: "Los comprobantes de Exportaci\u00f3n s\u00f3lo soportan declaraci\u00f3n de ITBIS 0%",
  SOME_ELECTRONIC_MINOR_EXPENSES_ARE_INVALID: "Los comprobantes de Gastos Menores s\u00f3lo soportan declaraci\u00f3n de facturaci\u00f3n exenta",
  SOME_ELECTRONIC_PURCHASES_ARE_INVALID: "Los comprobantes de Compras Electr\u00f3nicas s\u00f3lo soportan declaraci\u00f3n de facturaci\u00f3n con retencion",
  SOME_ELECTRONIC_PURCHASES_SERVICE_ITEM_INVALID: "Los comprobantes de Compras Electr\u00f3nicas s\u00f3lo soportan declaraci\u00f3n de facturaci\u00f3n de Servicio con retencion ISR",
  ELECTRONIC_MINOR_EXPENSES_BUYER_INVALID: "Los datos del comprador para comprobantes de Compras Electr\u00f3nicas es obligatorio",
  ELECTRONIC_FOREIGN_PAYMENT_VOUCHER_INVALID: "Los Comprobantes para Pagos al Exterior Electr\u00f3nico s\u00f3lo soportan declaraci\u00f3n de facturaci\u00f3n exenta con retencion de ISR",
  RNC_AND_FOREIGN_ID_NOT_ALLOWED: "Los datos del Rnc e IdentificadorExtranjero no pueden ser especificados al mismo tiempo",
  SOME_EXENT_ITEMS_ARE_INVALID: "Uno o m\u00e1s productos exentos son invalidos ya que presentan informaci\u00f3n de ITBIS",
  SOME_ECFS_ARE_MISSING: "Algunos de los comprobantes no son v\u00e1lidos. Por favor validar los datos suministrados",
  SEQUENTIAL_IS_MISSING: "Debe asignar una secuencia a el tipo de comprobante",
  DB_23505_ERROR: {
    message: 'Operaci\u00f3n inv\u00e1lida debido a que est\u00e1 intentando duplicar @message.',
    error: 'DB_23505_ERROR'
  },
  DB_PERSISTENCE_FAILED: {
    message: 'La informaci\u00f3n no pudo ser persistida en la base de datos. Contactar con el departamento de IT',
    error: 'DB_PERSISTENCE_FAILED'
  },
  DB_ITBIS_INVALID_DATE: {
    message: `Si fecha es mayor a la fecha de vigencia entonces se guardar\u00e1 un nuevo registro. Por el contrario, la fecha debe ser igual a una fecha vigente para ser editada.`,
    error: 'DB_ITBIS_INVALID_DATE'
  },
  /**
   * contiene 2 variables a remplazar @retainedVAT y @chargedVAT
   */
  ITBIS_INVALID_RETAINEDVAT: {
    message: `ITBIS retenido (@retainedVAT) debe ser menor que el ITBIS facturado (@chargedVAT)`,
    error: "ITBIS_INVALID_RETAINEDVAT_FORMATEABLE"
  },
  SEQUENTIAL_RANGE_VALUES_INVALID: "No puede asignar un rango de secuencia dentro o menor que el rango actual",
  SEQUENTIAL_MIN_RANGE_VALUES_INVALID: "No puede asignar un rango de secuencia minima menor o mayor que el rango actual",
  SEQUENTIAL_MAX_RANGE_VALUES_INVALID: "No puede asignar una secuencia final menor a la secuncia actual",
}

export const CONSTANT_EVENT_LOG = {
  EVENT_LOG_ADDED: 'EVENT_LOG_ADDED',
  EVENT_LOG_COMMITTED: 'EVENT_LOG_COMMITED',
  EVENT_LOG_SAVED: 'EVENT_LOG_SAVED',
};

export const EMIT_EVENT_NAMES = Object.freeze({
  CONTACTABILITY_SEND_NOTIFICATION: "CONTACTABILITY_SEND_NOTIFICATION",
  CONTACTABILITY_SEND_BATCH_NOTIFICATION: "CONTACTABILITY_SEND_BATCH_NOTIFICATION",
  SERVICIOS_EXTERNOS_CONSULTA_PADRON_FISICO: "SERVICIOS_EXTERNOS_CONSULTA_PADRON_FISICO",
  SISTEMA_DE_CATALOGOS__FIND_CATALOG_TYPE_ITEMS__SUCURSAL: "SISTEMA_DE_CATALOGOS::FIND_CATALOG_TYPE_ITEMS::SUCURSAL",
  GENERAR_ENCF_MASTER_DATA_TC: (EVENT_LOCAL && process.env.GENERAR_ENCF_MASTER_DATA_TC_LOCAL != null) ? process.env.GENERAR_ENCF_MASTER_DATA_TC_LOCAL : "GENERAR_ENCF_MASTER_DATA_TC"
});

export const EMIT_EVENT_REPLYTO_NAMES = Object.freeze({
  [EMIT_EVENT_NAMES.SERVICIOS_EXTERNOS_CONSULTA_PADRON_FISICO]: 'SERVICIOS_EXTERNOS_CONSULTA_PADRON_FISICO_RESPONSE',
  [EMIT_EVENT_NAMES.SISTEMA_DE_CATALOGOS__FIND_CATALOG_TYPE_ITEMS__SUCURSAL]: 'SISTEMA_DE_CATALOGOS::FIND_CATALOG_TYPE_ITEMS_RESPONSE::SUCURSAL',
});

export const FORMAT_DATES = {
  ES: "dd-MM-yyyy",
  ISO: "yyyy-MM-dd"
}

export const RESPONSE_DESCRIPTION = {
  RECORD_NOT_FOUND: "Registro no encontrado",
  RECORD_UPDATED: "Registro actualizado",
  RECORD_SAVED: "Registro guardado",
  RECORD_IN_USE: "Este registro est\u00e1 siendo utilizado",
};

export const NUMX_IS_EMPTY = "El n\u00fAmero de Transacci\u00f3n est\u00e1 vac\u00eDo"
export const NUMX_ALREADY_EXISTS = "El N\u00fAmero de Transacci\u00f3n ya se encuentra registrado"
export const SEQUENCE_FOR_ECF_TYPE_NOT_EXISTS = "Secuencia para el tipo de ECF no pudo ser encontrado, favor verificar o contactar con el administrador"
export const SEQUENCE_NOT_RESERVED = "El N\u00fAmero de Secuencia no se encuentra reservado para el tipo de comprobante"
export const SEQUENCE_ALREADY_USED = "El N\u00fAmero de Secuencia ya se encuentra registrado"
export const HEADER_PROPERTY_MANDATORY = "La propiead headers es obligatoria"
export const DATA_PROPERTY_MANDATORY = "La propiead data es obligatoria"
export const CODE_USER_EMPTY = "El CodeUser esta vac\u00eDo"
export const CODE_USER_IS_NOT_VALID = "El CodeUser no es invalido"
export const TOKEN_EMPTY = "El Token esta vac\u00eDo"
export const ECF_TYPE_NOT_VALID = 'El tipoeCF no es v\u00e1lido'
export const INCOMING_TYPE_NOT_VALID = 'El tipoIngresos no es v\u00e1lido'
export const PAYMENT_TYPE_NOT_VALID = 'El tipoPago no es v\u00e1lido'
export const PRODUCT_NAME_NOT_VALID = 'El nombre de uno de los productos no es v\u00e1lido'
export const PRODUCT_QTY_NOT_VALID = 'La cantidad establecida para uno de los productos no es v\u00e1lida'
export const PRODUCT_PRICE_NOT_VALID = 'La Precio Unitario establecida para uno de los productos no es v\u00e1lido'
export const BUYER_LEGAL_NAME_NOT_VALID = 'Razon Social del Comprador No V\u00e1lido'
export const DOCUMENT_NOT_VALID = 'No. Documento No V\u00e1lido'
export const DOCUMENT_IS_EMPTY = 'No fue provisto el documento de identificaci\u00f3n'
export const EXTERNAL_CLIENT_IS_EMPTY = 'No fue provisto el identificador de sistema (sistemaCliente).'

export const ENCF_MANDATORY = 'El campo Encf es obligatorio'
export const RNC_MANDATORY = 'RNC Y La Raz\u00f3n social son obligatorios'
export const BILLING_INDICATOR_NOT_VALID = 'El Indicador de Facturaci\u00f3n no es v\u00e1lido'
export const GOOD_OR_SERVICE_INDICATOR_NOT_VALID = 'El Indicador de Bien o Servicio no es valido'
export const SEQUENCE_IS_NOT_VALID = 'La secuencia no es v\u00e1lida'
export const SUPPLY_METHOD_NOT_VALID = 'El metodoAbastecimiento no es v\u00e1lido'
export const OPERATION_MODE_NOT_VALID = 'El modoOperacion no es v\u00e1lido'
export const ENCF_NOT_VALID_TO_SUPLLY_METHOD = 'El encf no es v\u00e1lido para este m\u00e9todo de abastecimiento'
export const ISSUANCE_DATE_NOT_VALID = 'La fechaEmision no es v\u00e1lida'
export const MISSING_TAXABLE_AMOUNT_INDICATOR = 'Falta el indicadorMontoGravado '
export const UNIQUE_ITEM = 'Este registo contiene valores \u00fAnicos registrado';
export const RETAINED_VAT_IS_NOT_VALID = "ITBIS Retenido no es v\u00e1lido";
export const RETAINED_ISR_IS_NOT_VALID = "ISR Retenido no es v\u00e1lido";

export const ACENTUADAS= {
  a: '\u00e1',
  e: '\u00e9',
  i: '\u00ed',
  o: '\u00f3',
  u: '\u00fa'
};

export const SWAGGER = {
  HEADER_NAME: 'x-swagger-request',
};

export const REDIS_CONSTANTS = {
  REDIS_SERVICE: 'REDIS_SERVICE',
  REDIS_CLI_PROVIDER: 'REDIS_INSTANCE_PROVIDER',
  KEY_PROJECT_PREFIX: `${(EVENT_LOCAL ? `${process.env.MQ_APPLICATION_NAME}-local` : "encf").toLocaleUpperCase()}`,
};