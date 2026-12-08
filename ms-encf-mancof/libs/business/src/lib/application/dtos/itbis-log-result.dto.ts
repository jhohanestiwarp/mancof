import { ApiResponseProperty } from "@nestjs/swagger";
import { ITBISStatusEnum } from "../../domain";

export class ITBISLogResultDto {
  @ApiResponseProperty({ type: Number })
  id: number;

  @ApiResponseProperty({ type: Number })
  value: number;

  @ApiResponseProperty()
  effectiveDate: string;

  @ApiResponseProperty()
  processedBy: string;

  @ApiResponseProperty({ enum: ITBISStatusEnum, type: ITBISStatusEnum })
  readonly status: ITBISStatusEnum;

  constructor(id: number, value: number, effectiveDate: string, processedBy: string, status: ITBISStatusEnum = ITBISStatusEnum.Repealed) {
    this.value = value;
    this.effectiveDate = effectiveDate;
    this.processedBy = processedBy;
    this.status = status;
    this.id = id;
  }

  static new(id: number, value: number, effectiveDate: string, processedBy: string, status: ITBISStatusEnum = ITBISStatusEnum.Repealed) {
    return new ITBISLogResultDto(id, +value, effectiveDate, processedBy, status)
  }
}
