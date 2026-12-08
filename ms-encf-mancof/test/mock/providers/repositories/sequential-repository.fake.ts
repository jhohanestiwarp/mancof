import { Repository } from 'typeorm';
import { Ecf, Sequential, SequentialRepository, SequentialView } from '../../../../libs/business/src';
import { DateTime } from 'luxon';

export const SequentialRepositoryFake = {
  target: Sequential,
  async getViewList(this: Repository<Sequential>, options): Promise<any[]> {

    const ecfRepo = this.manager.getRepository(Ecf);
    const qb = ecfRepo.createQueryBuilder("ecf")
      .innerJoin("ecf.sequential", "seq")
      .select([
        `max(ecf.seq) as seq`,
        `seq.id as seq_id`
      ])
      .groupBy("seq.id")

    const ecfs = await qb.getRawMany()

    const result = (await this.find({
      where: {
        typeTaxReceipt: {
          id: options?.typeTaxReceiptId
        }
      }
    }))
      .map(s => {

        return {
          exp: DateTime.local().plus({ days: 1 }).toISO(),
          auth: DateTime.local().toISO(),
          min: s.min,
          curr: ecfs.find(e => e.seq_id == s.id)?.seq,
          max: s.max,
          type: s.typeTaxReceipt.type,
          assgmntDate: DateTime.local().toISO(),
          range: (s.max - s.min) + 1,
          id: s.id,
          name: s.typeTaxReceipt.name,
          processedBy: s.processedBy,
          typeTaxReceiptId: s.typeTaxReceipt.id,
        } as SequentialView
      });

    return result;
  },
  async getViewHistory(this: Repository<Sequential>, _) {
    const result = (await this.find())
      .map(s => {
        return {
          exp: DateTime.local().plus({ days: 1 }).toISO(),
          auth: DateTime.local().toISO(),
          min: s.min,
          curr: 1,
          max: s.max,
          type: s.typeTaxReceipt.type,
          assgmntDate: DateTime.local().toISO(),
          range: (s.max - s.min) + 1,
          id: s.id,
          name: s.typeTaxReceipt.name,
          processedBy: s.processedBy,
          typeTaxReceiptId: s.typeTaxReceipt.id,
        } as SequentialView
      });

    return result;
  }
};

const getViewListSpy = jest.spyOn(SequentialRepository, "getViewList")
const getViewHistorySpy = jest.spyOn(SequentialRepository, "getViewHistory")

export function loadSequentialRepositorySpyOn(this: Repository<Sequential>) {

  const self = this;

  getViewListSpy.mockImplementation((...args) => SequentialRepositoryFake.getViewList.apply(self, args));
  getViewHistorySpy.mockImplementation((...args) => SequentialRepositoryFake.getViewHistory.apply(self, args));
}
