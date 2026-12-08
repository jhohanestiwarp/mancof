import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from "@nestjs/common";
import { Branch, BranchValue, ListValue } from "../../domain";
import { EntityManager, ILike, Repository } from "typeorm";
import { BranchInputDto, BranchInputUpdateDto, BranchListDto } from "../dtos";
import { CONSTANT_ERRORS } from "../../common";

@Injectable()
export class BranchService {

    repo: Repository<Branch>;

    constructor(
        private readonly manager: EntityManager,
    ){
        this.repo = this.manager.getRepository(Branch);
    }

    /*
    * Creación de la nueva sucursal  
    */
    async create(branch: BranchInputDto){

        const resp = {
            msg: "Registro Guardado"
        }

        // Validar si el registro no ha sido eliminado en algun momento
        let validateRecord = await this.repo.findOne({
            withDeleted: true,
            where:{
                code: branch.code
            },
            select: {id: true}
        });

        // Si ha sido eliminado reactivarlo
        if(validateRecord){
            branch["id"] = validateRecord.id;
            // Restauración de registro
            await this.repo.restore({id: validateRecord.id});
        }

        try{
            await this.repo.save(branch);
        }catch ({ code, detail, message, ...rest }) {
            throw new BadRequestException({ code, detail, message }, CONSTANT_ERRORS.DB_PERSISTENCE_FAILED.message);
        }

        return resp;
    }

    /*
    * Actualizar sucursal  
    */
    async update(branch: BranchInputUpdateDto): Promise<{msg: string}>{

        const resp = {
            msg: "Registro actualizado"
        }

        try{
            await this.repo.save(branch);
            return resp;
        }catch ({ code, detail, message, ...rest }) {
            throw new BadRequestException({ code, detail, message }, CONSTANT_ERRORS.DB_PERSISTENCE_FAILED.message);
        }
    }

    /**
     * Obtener registro solitado por el ID
     */
    async get(id: number) : Promise<BranchValue>{

        let resp : BranchValue;
        resp = await this.repo.findOne({
            select:{
                id: true,
                code: true,
                codeT24: true,
                name: true,
                tag: true,
                processedAt: true,
                processedBy: true,
            },
            where: { id }
        });

        if(!resp){
            resp = {
                id: 0,
                code: '',
                codeT24: '',
                name: '',
                tag: '',
                processedAt: '',
                processedBy: ''
            }
        }
        
        return resp;
    }

    /**
     * Obtener el listado completo de los registros y su cantidad total limit 10 y pagina 1 por defecto
    */
    async list(query: BranchListDto): Promise<ListValue>{
        
        const page = (query.page - 1) * query.limit;
        const take = query.limit;
        const keyword = query.keyword ?? undefined;

        const db = this.getAllBranch(take, page, keyword);

        const [result, count] = await db.getManyAndCount();

        return { count, limit: take, result, page: query.page };
    }

    /**
     * Obtener todas las sucursales de la db
    */
    private getAllBranch(take: number, page: number, keyword: string) {
        const db = this.repo.createQueryBuilder("b")
            .select([
                "b.id",
                "b.code",
                "b.codeT24",
                "b.name",
                "b.tag",
                "b.processed_by",
                "b.processed_at"
            ])
            .limit(take)
            .offset(page);

        // Filtrar por nombre y tag si el parametro keyword no es nulo
        if (keyword) {
            db.where("concat(b.name, ' ', b.tag) ilike :keyword", { keyword: `%${keyword}%` });
        }
        return db;
    }

    // Eliminar
    async delete(id: number) : Promise<{msg: string, deleted: boolean}>{

        const resp = {
            deleted: true,
            msg: "Registro eliminado"
        }

        const before = await this.repo.findOne({ where: {id}});

        if(!before){
            throw new NotFoundException('Registro no encontrado');
        }

        await this.repo.softRemove(before);

        return resp;
    }
}