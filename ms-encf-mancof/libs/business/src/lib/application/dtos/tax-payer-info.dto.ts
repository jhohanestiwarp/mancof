
export enum TaxPayerStatusEnum {
  ACTIVE = 'ACTIVO',
  ANULLED = 'ANULADO',
  TEMPORAL = 'CESE TEMPORAL',
  INACTIVE = 'DADO DE BAJA',
  REJECTED = 'RECHAZADO',
  SUSPENDED = 'SUSPENDIDO',
};

export enum TaxPayerRegimenEnum {
  NORMAL = 'NORMAL',
  RST = 'RST',
  PST = 'PST',
};

export class TaxPayerInfoDto {
  id: string;
  regimenPagos: TaxPayerRegimenEnum;
  nombreComercial: string;
  fecha: string;
  actividadEconomica: string;
  estadoRnc: TaxPayerStatusEnum;
  name: string;
  code: string;
  parentCode: string;
  orderBy: Record<string, any>;
  active: boolean;
  telefono?: string;
  direccion?: string;
  isSpecialRegime?: boolean;
  foreignerId?: string;
}
