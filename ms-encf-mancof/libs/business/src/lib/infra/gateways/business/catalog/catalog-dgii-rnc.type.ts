export type CatalogDgiiRncType = {
  id: string;
  regimen_pagos: string;
  nombre_comercial: string;
  fecha: string;
  actividad_economica: string;
  estado_rnc: string;
  name: string;
  code: string;
  parentCode: string;
  orderBy: Record<string, any>,
  active: boolean;
  telefono?: string;
  direccion?: string;
  isSpecialRegime?: boolean;
};
