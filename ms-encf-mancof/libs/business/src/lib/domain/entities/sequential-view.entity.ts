import { ViewColumn } from 'typeorm';
export class SequentialView {
  @ViewColumn()
  id: number;

  @ViewColumn()
  type: number;

  @ViewColumn({ name: "type_tax_receipt_id" })
  typeTaxReceiptId: number;

  @ViewColumn({ name: "threshold" })
  threshold?: number;

  @ViewColumn()
  curr?: number;

  @ViewColumn()
  range?: number;

  @ViewColumn()
  remaining?: number;

  @ViewColumn()
  remainingPercent?: number;

  @ViewColumn()
  consumedPercent?: number;

  @ViewColumn()
  notice?: "alert-warn" | "alert-error" | string;

  @ViewColumn()
  notifiedDate?: Date | string;

  @ViewColumn()
  rangeDays?: number;

  @ViewColumn()
  remainingDays?: number;

  @ViewColumn()
  name: string;

  @ViewColumn()
  auth: string;

  @ViewColumn()
  exp: string;

  @ViewColumn()
  min: number;

  @ViewColumn()
  max: number;

  @ViewColumn()
  assgmntDate: Date | string;

  @ViewColumn()
  processedBy: string;

  @ViewColumn()
  status?: string;

  @ViewColumn()
  exists?: boolean;

  @ViewColumn()
  grouped?: boolean;
}

export default SequentialView;
