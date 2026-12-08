import { isNumber } from "class-validator";
import { IPaginationType } from "../base";

export function getLimitAndSkip(paginationDto: IPaginationType | undefined): {
  skip: number | undefined;
  limit: number | undefined;
} {

  if (!paginationDto)
    return { skip: undefined, limit: undefined };

  // eslint-disable-next-line prefer-const
  let { skip, limit } = paginationDto

  if (paginationDto.skip == 0) {
    skip = 1;
  }

  skip = Number(skip)
  limit = Number(limit)

  if (!isNumber(skip)) skip = undefined
  if (!isNumber(limit)) limit = undefined

  if (skip && limit) {
    skip = limit * (skip - 1)
  }

  return {
    limit,
    skip
  }
}
