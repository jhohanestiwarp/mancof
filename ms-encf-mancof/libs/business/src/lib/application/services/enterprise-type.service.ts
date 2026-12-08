import { Injectable, NotFoundException } from "@nestjs/common";
import { EntityManager, ILike, Repository } from "typeorm";
import { EnterpriseType, TaxPayer } from "../../domain";
import { EnterpriseTypeDto } from "../dtos/enterprise-type.dto";
import { EnterpriseTypeListDto } from "../dtos";
import { RESPONSE_DESCRIPTION } from "../../common";


@Injectable()
export class EnterpriseTypeService{

    private readonly repo: Repository<EnterpriseType>;
    private readonly taxPayer: Repository<TaxPayer>;

    constructor(
        private readonly manager: EntityManager
    ) {
        this.repo = this.manager.getRepository(EnterpriseType);
        this.taxPayer = this.manager.getRepository(TaxPayer);
    }

    async create(enterpriseTypeDto: EnterpriseTypeDto){
        await this.repo.save(enterpriseTypeDto);
        return { msg: RESPONSE_DESCRIPTION.RECORD_SAVED };
    }

    async get(id: number){
        const enterpriseType = await this.repo.findOne({
            select:{
                id: true,
                description: true,
                processedAt: true,
                processedBy: true
            },
            where: { id }
        });

        if(!enterpriseType){
            throw new NotFoundException(RESPONSE_DESCRIPTION.RECORD_NOT_FOUND);
        }

        return enterpriseType;
    }

    async getList(query: EnterpriseTypeListDto){
        const page = (query.page - 1) * query.limit;
        const take = query.limit;
        const whereCondition = query.description ? {
            description: ILike(`%${query.description}%`)
        } : null

        const [ result, count ] = await this.repo.findAndCount({
            select:{
                id: true,
                description: true,
                processedBy: true,
                processedAt: true
            },
            skip: page,
            take: take,
            where: whereCondition
        });

        return { count: count, limit: take, result, page: query.page };
    }

    async update(id: number, enterpriseTypeUpdateDto: EnterpriseTypeDto){
        let enterpriseType = await this.repo.findOne({ where: {id} });

        if(!enterpriseType){
            throw new NotFoundException(RESPONSE_DESCRIPTION.RECORD_NOT_FOUND);
        }

        enterpriseType.description = enterpriseTypeUpdateDto.description;
        await this.repo.save(enterpriseType);

        return { msg: RESPONSE_DESCRIPTION.RECORD_UPDATED };
    }

    async delete(id: number){
        const enterpriseType = await this.repo.findOne({ where: {id} });

        if(!enterpriseType){
            throw new NotFoundException(RESPONSE_DESCRIPTION.RECORD_NOT_FOUND);
        }

        /**
         * Validar que no se haya agregado a algun contribuyente
         */
        const taxPayer = await this.taxPayer.findOne({where: {enterpriseType: {id: id}}});
        if(taxPayer){
            throw new NotFoundException(RESPONSE_DESCRIPTION.RECORD_IN_USE);
        }

        await this.repo.softRemove(enterpriseType);

        return { deleted: true, msg: RESPONSE_DESCRIPTION.RECORD_UPDATED }
    }
}