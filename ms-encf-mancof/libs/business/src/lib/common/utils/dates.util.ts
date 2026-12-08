import { isDate, isDateString } from "class-validator";
import { DateTime, Settings } from "luxon";

export const tz = {
  default: Settings.defaultZone.name.replace(" ", ""),
  santo_domingo: "America/Santo_Domingo"
}


/**
 * Convierte una fecha genérica de la base datos a una
 * con la zona especificada o la establecida por el backend
 */
export function sqlDateToDate(input, options?: { zone?: string, format?: string }) {

  const origin = getDate(input);

  // Convertir a la zona horaria 'UTC'
  const formatOffset = 'yyyy-MM-dd HH:mm:ss.SSS';

  const fechaUTC = `${origin.toFormat(formatOffset)}+00`;
  const result = DateTime.fromSQL(fechaUTC, { zone: options?.zone ?? DateTime.local().zoneName });

  return result;
}

export function getDate(value: any): DateTime {
  if (isDateString(value))
    return DateTime.fromISO(value);
  else if (isDate(value)) {
    return DateTime.fromJSDate(value)
  }
  return value;
}
