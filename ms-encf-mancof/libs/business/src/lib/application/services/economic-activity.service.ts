import { Injectable, NotFoundException } from "@nestjs/common";
import { EntityManager, Repository } from "typeorm";
import { EconomicActivity, TaxPayer } from "../../domain";
import { RESPONSE_DESCRIPTION } from "../../common";

@Injectable()
export class EconomicActivityService{
    
    private readonly repo: Repository<EconomicActivity>;
    private readonly taxPayer: Repository<TaxPayer>;

    constructor(
        private readonly manager: EntityManager
    ) {
        this.repo = this.manager.getRepository(EconomicActivity);
        this.taxPayer = this.manager.getRepository(TaxPayer);
    }

    async delete(id: number){

        const economicActivity = await this.repo.findOne({where: {id}});

        if(!economicActivity){
            throw new NotFoundException(RESPONSE_DESCRIPTION.RECORD_NOT_FOUND);
        }

        /**
         * Validar que no se haya agregado a algun contribuyente
         */
        const taxPayer = await this.taxPayer.findOne({where: {economicActivity: {id: id}}});
        if(taxPayer){
            throw new NotFoundException(RESPONSE_DESCRIPTION.RECORD_IN_USE);
        }

        await this.repo.softRemove(economicActivity);

        return { deleted: true, msg: RESPONSE_DESCRIPTION.RECORD_UPDATED }
    }
}