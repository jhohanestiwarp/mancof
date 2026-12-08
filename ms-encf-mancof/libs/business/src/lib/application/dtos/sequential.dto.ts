import { ApiResponseProperty } from "@nestjs/swagger";
import { SequentialView } from "../../domain";
import { FORMAT_DATES, sqlDateToDate } from "../../common";

export class SequentialDto {
  @ApiResponseProperty({ type: Number })
  id: number;

  @ApiResponseProperty()
  type: number;

  @ApiResponseProperty()
  assignmentDate: string;

  @ApiResponseProperty()
  expirationDate: string;

  @ApiResponseProperty()
  authorizeDate: string;

  @ApiResponseProperty({ type: Number })
  sequentialMin: number;

  @ApiResponseProperty({ type: Number })
  sequentialMax: number;

  @ApiResponseProperty({ type: Number })
  sequentialCurr: number;

  @ApiResponseProperty({ type: Number })
  typeTaxReceiptId: number;

  @ApiResponseProperty({ type: Number })
  threshold: number;

  @ApiResponseProperty({ type: Number })
  remaining: number;

  @ApiResponseProperty({ type: String })
  notice: "alert-warn" | "alert-error" | string;

  @ApiResponseProperty({ type: Date })
  notifiedDate: Date | string;

  @ApiResponseProperty()
  name: string;

  status: string;
  processedBy: string;
  grouped: boolean;

  constructor(inputView: SequentialView) {
    this.init(inputView);
  }

  init(inputView: SequentialView) {

    this.id = inputView.id;
    this.assignmentDate = sqlDateToDate(inputView.assgmntDate).toFormat(`${FORMAT_DATES.ISO} hh:mm a`);
    this.authorizeDate = inputView.auth;
    this.expirationDate = inputView.exp;
    this.id = inputView.id;
    this.remaining = inputView.remainingPercent;
    this.sequentialCurr = inputView.curr;
    this.sequentialMax = inputView.max;
    this.sequentialMin = inputView.min;
    this.threshold = inputView.threshold;
    this.type = inputView.type;
    this.typeTaxReceiptId = inputView.typeTaxReceiptId;
    this.notice = inputView.notice;
    this.notifiedDate = inputView.notifiedDate;
    this.name = inputView.name;
    this.status = inputView.status;
    this.processedBy = inputView.processedBy;
    this.grouped = inputView.grouped;
  }

  static new(inputView: SequentialView) {
    return new SequentialDto(inputView);
  }
}
