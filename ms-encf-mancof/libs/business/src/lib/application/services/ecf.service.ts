import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  forwardRef,
} from "@nestjs/common";
import {
  Between,
  EntityManager,
  Equal,
  EqualOperator,
  FindOptionsWhere,
  ILike,
  In,
  IsNull,
  Not,
  Repository,
} from "typeorm";
import {
  EcfListDto,
  EcfPaginatedListDto,
  EcfPaginatedPayloadDto,
} from "../dtos";
import {
  BillingIndicatorEnum,
  Ecf,
  EcfItem,
  EcfRepository,
  EcfTaxableAmountIndicatorEnum,
  EcfTracer,
  EcfTypeEnum,
  EcfView,
  EconomicCategoryTypeEnum,
  OnEventEnum,
  Sequential,
  TypeTaxReceipt,
} from "../../domain";
import { DateTime } from "luxon";

import {
  CONSTANT_ERRORS,
  DGII_LIMIT_DOC_REQUIRED,
  breakDownAmount,
  getDate,
  getLimitAndSkip,
} from "../../common";
import {
  IXmlEcfFactorySerializeResult,
  XmlEcfContextFactory,
} from "../factories";
import { OnEvent } from "@nestjs/event-emitter";
import { SequentialService } from "./sequential.service";

import { ConfigService } from "@nestjs/config";
import { isEmpty } from "class-validator";
import { EcfDebitCreditNoteDto } from "../dtos/ecf-debit-credit-note.dto";

@Injectable()
export class EcfService {
  private readonly logger = new Logger(EcfService.name);
  repo: Repository<Ecf> & typeof EcfRepository;
  constructor(
    private readonly config: ConfigService,
    private readonly manager: EntityManager,
    private readonly xfactory: XmlEcfContextFactory,
    @Inject(forwardRef(() => SequentialService))
    private readonly seqService: SequentialService,
  ) {
    this.repo = this.manager.getRepository(Ecf).extend(EcfRepository);
  }

  /**
   * Obtiene una lista de ecf paginado
   */
  async getViewPaged(input: EcfPaginatedPayloadDto) {
    const repo = this.repo;

    const businessName = (input.name && ILike(`%${input.name}%`)) || undefined;

    // query.docNum inicia con E, busca por encf
    const eseq =
      input.docNum?.length > 11 && input.docNum.startsWith("E")
        ? Equal(input.docNum)
        : undefined;

    let type: number | EqualOperator<number> =
      (eseq && Equal(+input.docNum.substring(1, 3))) || undefined;
    const seq =
      (eseq &&
        Equal(+input.docNum.replace(`E${input.docNum.substring(1, 3)}`, ""))) ||
      undefined;

    // no query.docNum inicia con E, busca por numero documento de contribuyente (cedula/rnc)
    const docId =
      eseq == undefined &&
      input.docNum?.length >= 9 &&
      input.docNum?.length <= 11
        ? Equal(input.docNum)
        : undefined;

    const issuanceDate =
      !!input.from && !!input.to
        ? (Between(input.from, input.to) as any)
        : undefined;

    const { skip, limit: take } = getLimitAndSkip({
      skip: input.page,
      limit: input.limit,
    });

    const id = input.typeTaxReceiptId;

    const isActive = input.onlyActives;

    const where = {
      isActive,
      businessName,
      seq,
      docId,
      issuanceDate,
      sequential: {
        typeTaxReceipt: {
          type,
          id,
        },
      },
    } as FindOptionsWhere<Ecf>;

    const [result, count] = await repo.getPaged({
      where,
      skip,
      take,
    });

    if (input.loadEncfAffected == true) {
      await this.getEncfAffected(result);
    }

    return { count, limit: input.limit, skip: input.page, result };
  }

  private async getEncfAffected(result: EcfView[]) {
    const repo = this.manager.getRepository(Ecf).extend(EcfRepository);

    const ecnIds = result
      .filter((r) => {
        return [
          EcfTypeEnum.electronicDebitNote,
          EcfTypeEnum.electronicCreditNote,
        ].includes(+r.type);
      })
      .map((r) => r.id);

    const parents = await repo.find({
      relations: {
        parent: {
          sequential: {
            typeTaxReceipt: true,
          },
        },
      },
      select: {
        id: true,
        parent: {
          id: true,
          seq: true,
          sequential: {
            id: true,
            typeTaxReceipt: {
              id: true,
              type: true,
            },
          },
        },
      },
      where: {
        id: In(ecnIds),
      },
    });

    for (let index = 0; index < parents.length; index++) {
      const { id, parent } = parents[index];

      const ecfIdx = result.findIndex((r) => r.id == id);
      result[ecfIdx].encfAffected = parent?.encf;
    }
  }

  async getListPaged(input: EcfPaginatedPayloadDto) {
    const listPaged = await this.getViewPaged(input);

    const result = listPaged.result.map((view) => {
      return EcfListDto.new(view);
    });

    return EcfPaginatedListDto.new(
      listPaged.count,
      listPaged.limit,
      input.page,
      result
    );
  }

  getDays(initialDate, finalDate): number {
    const startDate = getDate(initialDate).startOf("day");
    const endDate = getDate(finalDate).endOf("day");
    const { days } = endDate.diff(startDate, "days").toObject();

    return Math.ceil(days);
  }

  /**
   * @desc Todo los elementos para el modulo correspondiente al front end
   */
  async getModuleElements() {
    // Solo los tipos de comprobantes que han sido asignados un sequential
    const typeTaxReceiptItems = await this.seqService.getTypeTaxReceiptItems(
      "assigned"
    );
    return {
      typeTaxReceiptItems,
    };
  }

  /**
   * Crea un ecf de tipo 34 (Nota de crédito)
   */
  async setEcfDebitCreditNotes(
    ecfsToApplyInput: EcfDebitCreditNoteDto[]
  ): Promise<Array<Ecf>> {
    const result = await this.manager.transaction(async (em: EntityManager) => {
      const repo = em.getRepository(Ecf).extend(EcfRepository);
      const repoTypeTaxReceipt = em.getRepository(TypeTaxReceipt);

      // Busca en la base datos todos los ecfs a cancelar
      const ecfsToApply: Ecf[] = await repo.many({
        where: {
          id: In(ecfsToApplyInput.map((x) => x.ecfId)),
          isActive: true,
        },
      });

      if (ecfsToApply.length < ecfsToApplyInput.length) {
        throw new BadRequestException(CONSTANT_ERRORS.SOME_ECFS_ARE_MISSING);
      }

      const ecfNotes: Array<Ecf> = [];

      for (let index = 0; index < ecfsToApplyInput.length; index++) {
        const ecfToApplyInput = ecfsToApplyInput[index];
        const ecfToApply = ecfsToApply.find(
          (x) => x.id == ecfToApplyInput.ecfId
        );
        const ecfNote = await this.setEcfDebitCreditNote(
          repo,
          repoTypeTaxReceipt,
          ecfToApplyInput,
          ecfToApply
        );

        ecfNotes.push(ecfNote);
      }

      return ecfNotes;
    });

    return result;
  }

  async setEcfDebitCreditNote(
    repo: Repository<Ecf> & typeof EcfRepository,
    repoTypeTaxReceipt: Repository<TypeTaxReceipt>,
    ecfToApplyInput: EcfDebitCreditNoteDto,
    ecfToApply: Ecf
  ) {
    ecfToApplyInput.type == undefined &&
      (ecfToApplyInput.type = EcfTypeEnum.electronicCreditNote);

    const { type: _type } = ecfToApplyInput;

    const typeTaxReceipt = await repoTypeTaxReceipt.findOne({
      where: { type: _type },
    });

    const ecfNote = await repo.nextEcf(typeTaxReceipt.id, _type);

    /**
     * Extraemos las propiedades que no deseamos copiar
     */
    const {
      id,
      seq,
      items,
      status,
      trackId,
      isActive,
      sequential,
      processedBy,
      processedAt,
      ...restEcfAffected
    } = ecfToApply;

    Object.assign(ecfNote, restEcfAffected);

    ecfNote.issuanceDate = DateTime.fromISO(ecfToApplyInput.issuanceDate).toJSDate();

    ecfNote.cancellationTypeId = ecfToApplyInput.cancellationTypeId;

    ecfNote.items = items.map(({ id, ...restItem }) => {
      if (
        ecfNote.taxableAmountIndicator !=
          EcfTaxableAmountIndicatorEnum.VatIncluded &&
        restItem.billingIndicator != BillingIndicatorEnum.ApplicableVat
      ) {
        return restItem;
      }

      /**
       * Sólo para Notas de Crédito que no
        tienen derecho a rebajar ITBIS. (Agregar en la 34Factory el
        indicador (IndicadorNotaCredito) que tomará valor 1 si la fecha
        es mayor a 30 días calendario de la emisión del e-CF afectado
       */
      if (
        _type == EcfTypeEnum.electronicCreditNote &&
        this.getDays(ecfToApply.issuanceDate, ecfToApplyInput.issuanceDate) > 30
      ) {

        ecfNote.taxableAmountIndicator !=
          EcfTaxableAmountIndicatorEnum.VatNotIncluded &&
          (ecfNote.taxableAmountIndicator =
            EcfTaxableAmountIndicatorEnum.VatNotIncluded);

        const { chargedVAT } = breakDownAmount(
          restItem.amount,
          restItem.vat,
          restItem.quantity
        );
        const amount = +restItem.amount - chargedVAT;

        return { ...restItem, retainedVAT: 0, amount };
      }

      return restItem;
    }) as EcfItem[];

    ecfToApply.isActive = false;
    ecfNote.parentId = ecfToApply.id;

    // guardar los cambios a el ecf afectado
    await repo.save(ecfToApply);
    // guardar la nota de credito
    await repo.save(ecfNote);

    return ecfNote;
  }

  /**
   * Permite realizar el save como parte de un transaction
   */
  async save(
    ecf: Ecf | Partial<Ecf>,
    transactionalEntityManager?: EntityManager
  );
  /**
   * Personalización del save
   */
  async save(
    ecf: Ecf,
    customSave?: (ecf: Ecf) => Promise<Ecf | void>,
    transactionalManager?: EntityManager
  );
  async save(ecf: Ecf, custom?: unknown, transactionalManager?: EntityManager) {
    const customIsFn = typeof custom == "function";

    const repo = (
      (customIsFn == false && (custom as EntityManager)) ||
      transactionalManager ||
      this.manager
    ).getRepository(Ecf);
    ecf = repo.create(ecf);

    if (ecf.sequential?.typeTaxReceipt == undefined) {
      ecf.sequential = await this.manager.findOneBy(Sequential, {
        id: ecf.sequential.id,
      });
    }

    let nextSequence = null;
    if ((ecf.seq ?? 0) == 0) {
      nextSequence = await this.repo.nextEcf(ecf.sequential.typeTaxReceipt.id);
      ecf.seq = nextSequence.seq;

      // Si existe una siguiente secuencia, actualizar la que ya tiene el ecf
      if (nextSequence?.sequential) {
        ecf.sequential = nextSequence?.sequential;
      }
    }

    await this.rulesAndValidators(ecf);

    if (customIsFn) {
      const result = (await custom(ecf)) as Ecf | void;
      return result ?? ecf;
    }

    ecf = await repo.save(ecf);
    return ecf;
  }

  /**
   * chequear si el valor es empty o si es 0
   */
  isDbZeroOrDbNullable(value: number) {
    return this.isNullOrEmpty(value) || +value == 0;
  }

  isNullOrEmpty(value) {
    return isEmpty(value);
  }

  setEcfAsExempted(ecf: Ecf) {
    for (let i = 0; i < ecf?.items?.length; i++) {
      const item = ecf.items[i];
      item.billingIndicator = BillingIndicatorEnum.Exempted;
      item.retainedVAT = undefined;
    }
  }

  async rulesAndValidators(ecf: Ecf) {
    await this.exemptItemValidation(ecf);
    await this.ecfAllowOneDocIdOrforeignerId(ecf);

    const options:Record<EcfTypeEnum, (ecf:Ecf)=>Promise<void>> ={
      [EcfTypeEnum.electronicPurchases]:this.ecfElectronicPurchases,
      [EcfTypeEnum.electronicSpecialRegimes]:this.electronicSpecialRegimes,
      [EcfTypeEnum.electronicMinorExpenses]:this.electronicMinorExpenses,
      [EcfTypeEnum.electronicExportVoucher]:this.electronicExportVoucher,
      [EcfTypeEnum.electronicForeignPaymentVoucher]:this.electronicForeignPaymentVoucher,
      [EcfTypeEnum.electronicConsumptionInvoice]:undefined,
      [EcfTypeEnum.electronicCreditNote]:undefined,
      [EcfTypeEnum.electronicDebitNote]:undefined,
      [EcfTypeEnum.electronicGovernmental]:undefined,
      [EcfTypeEnum.electronicTaxCreditInvoice]:undefined,
    }

    const type: EcfTypeEnum = +ecf.sequential.typeTaxReceipt.type;
    options[type]?.call(this, ecf);
  }

  async ecfElectronicPurchases(ecf: Ecf) {
    const isBuyerInformationEmpty =
      this.isNullOrEmpty(ecf.businessName) ||
      (this.isNullOrEmpty(ecf.docId) && this.isNullOrEmpty(ecf.foreignerId));

    if (isBuyerInformationEmpty) {
      throw new BadRequestException(
        CONSTANT_ERRORS.ELECTRONIC_MINOR_EXPENSES_BUYER_INVALID
      );
    }

    const isValid = ecf.items.every((item) => {
      return (
        !this.isDbZeroOrDbNullable(item.vat) &&
        !this.isDbZeroOrDbNullable(item.retainedVAT)
      );
    });
    
    if (isValid == false) {
      throw new BadRequestException(
        CONSTANT_ERRORS.SOME_ELECTRONIC_PURCHASES_ARE_INVALID
      );
    }

    const serviceItemWithoutISR = ecf.items.some((item) => {
      return (
        item.economicActivityType == EconomicCategoryTypeEnum.Service &&
        this.isDbZeroOrDbNullable(item.retainedISR)
      );
    });

    if (serviceItemWithoutISR) {
      throw new BadRequestException(
        CONSTANT_ERRORS.SOME_ELECTRONIC_PURCHASES_SERVICE_ITEM_INVALID
      );
    }
  }

  async electronicSpecialRegimes(ecf: Ecf) {
    ecf.items = ecf.items.map((item) => {
      return ({...item, billingIndicator: BillingIndicatorEnum.Exempted});
    });
  }

  async electronicMinorExpenses(ecf: Ecf) {
    ecf.items = ecf.items.map((item) => {
      return ({...item, billingIndicator: BillingIndicatorEnum.Exempted});
    });
  }

  async electronicExportVoucher(ecf: Ecf) {
    const isValid = ecf.items.every((item) => {
      return (
        item.billingIndicator == BillingIndicatorEnum.ITBIS3 &&
        this.isDbZeroOrDbNullable(item.vat) &&
        this.isDbZeroOrDbNullable(item.retainedVAT)
      );
    });
    if (isValid == false) {
      throw new BadRequestException(
        CONSTANT_ERRORS.SOME_ELECTRONIC_EXPORT_VOUCHER_ARE_INVALID
      );
    }
  }

  async electronicForeignPaymentVoucher(ecf: Ecf) {
    ecf.items = ecf.items.map((item) => {
      return ({...item, billingIndicator: BillingIndicatorEnum.Exempted});
    });
  }

  async ecfAllowOneDocIdOrforeignerId(ecf: Ecf) {
    if (!this.isNullOrEmpty(ecf.docId) && !this.isNullOrEmpty(ecf.foreignerId))
      throw new BadRequestException(
        CONSTANT_ERRORS.RNC_AND_FOREIGN_ID_NOT_ALLOWED
      );
  }

  async exemptItemValidation(ecf: Ecf) {
    ecf.items.forEach((item) => {
      if (
        item.billingIndicator == BillingIndicatorEnum.Exempted &&
        (!this.isDbZeroOrDbNullable(item.vat) ||
          !this.isDbZeroOrDbNullable(item.retainedVAT))
      ) {
        throw new BadRequestException(
          CONSTANT_ERRORS.SOME_EXENT_ITEMS_ARE_INVALID
        );
      }
    });
  }

}
