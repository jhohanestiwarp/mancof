import { Repository } from 'typeorm';
import { Ecf, EcfRepository, Sequential, SequentialSegment, nextEcfApprovableBody, nextEcfBody } from './../../../../libs/business/src';
import { SequentialRepositoryFake } from './sequential-repository.fake';


/**
 * Personalización/extension de Repository<Ecf>
 */
export const EcfRepositoryFake = {
  target: Ecf,
  async nextEcf(this: Repository<Ecf>, typeTaxReceiptId: number, type?: string, quantityToReserve?: number) {
    // const seqRepo = this.manager.getRepository(Sequential).extend(SequentialRepositoryFake);
    // const segmentRepo = this.manager.getRepository(SequentialSegment);

    return await nextEcfBody.call(this, /* seqRepo, segmentRepo, */ typeTaxReceiptId, type, quantityToReserve);
  },
  async nextEcfApprovable(this: Repository<Ecf>, typeTaxReceiptId: number) {
    const seqRepo = this.manager.getRepository(Sequential).extend(SequentialRepositoryFake);
    return await nextEcfApprovableBody.call(this, seqRepo, typeTaxReceiptId);
  }
};

const nextEcfSpy = jest.spyOn(EcfRepository, "nextEcf")
const nextEcfApprovableSpy = jest.spyOn(EcfRepository, "nextEcfApprovable")

export function loadEcfRepositorySpyOn(this: Repository<Ecf>) {

  const self = this;

  nextEcfSpy.mockImplementation((...args) => EcfRepositoryFake.nextEcf.apply(self, args));
  nextEcfApprovableSpy.mockImplementation((...args) => EcfRepositoryFake.nextEcfApprovable.apply(self, args));
}
