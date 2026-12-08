import { ViewEntity, ViewColumn } from 'typeorm'

export class EcfView {
  @ViewColumn()
  id: number;

  @ViewColumn({})
  processedAt: Date;

  @ViewColumn({})
  seq: number;

  @ViewColumn({})
  eseq: string;

  @ViewColumn({})
  docId: string;

  @ViewColumn({})
  businessName: string;

  @ViewColumn({})
  issuanceDate: Date;

  @ViewColumn({})
  totalAmount: number;

  @ViewColumn({})
  retainedVat: number;

  @ViewColumn({})
  chargedVat: number;

  @ViewColumn({})
  sequentialId: number;

  @ViewColumn({})
  expDate: string;

  @ViewColumn({})
  type: string;

  @ViewColumn({})
  name: string;

  @ViewColumn({})
  concept: string;

  @ViewColumn({})
  isActive: boolean;

  @ViewColumn({})
  secureCodeECF: string;

  encfAffected?: string;
}

export default EcfView;
