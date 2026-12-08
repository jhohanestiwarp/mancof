import { HttpService } from "@nestjs/axios";
import { CatalogBranchType, CatalogCityType, CatalogDgiiRncType, CatalogDistrictType, IBusinessGateway } from ".";

export abstract class IBusinessApiRestfulGateway {

  constructor(
    protected readonly httpService: HttpService,
    protected readonly gateway: IBusinessGateway
  ) { }

  /**
  * @desc Obtener todas las sucursales que estan activas
  */
  abstract getBranchList(): Promise<CatalogBranchType[]>
  
  /**
  * @desc Obtener datos del RNC solicitado
  */
  abstract getDgiiRnc(rnc: string): Promise<CatalogDgiiRncType>

  /**
  * @desc Obtiene todas las ciudades activas
  */
  abstract getCityList(): Promise<CatalogCityType[]>

  /**
  * @desc Obtiene todos los distritos activos
  */
  abstract getDistrictList(cityCode: string): Promise<CatalogDistrictType[]>
}
