import { PaymentMethodEnum } from "../enum"

export type keyEnumPaymentMethod = keyof typeof PaymentMethodEnum;
export type PaymentMethodType = {
    [key in keyEnumPaymentMethod ]?: number
}

export type PaymentMethodInput = {
  code: number; // Cambiamos el tipo a número
  amount: number;
}

export function isValidPaymentMethod(value: number) {
  return Object.values(PaymentMethodEnum).includes(value);
}
