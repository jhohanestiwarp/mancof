import { HttpService } from "@nestjs/axios";
import { Injectable } from "@nestjs/common";
import { AxiosRequestConfig } from "axios";
import { firstValueFrom, map } from "rxjs";
import { CatalogBranchType, CatalogCityType, CatalogDgiiRncType, CatalogDistrictType, IBusinessApiRestfulGateway, IBusinessGateway, ITokenManager, PayloadCatalogType } from "@ms-encf-mancof/business";
import { orderBy } from "lodash";
import { ConfigService } from "@nestjs/config";


@Injectable()
export class ApapApiRestfulGateway extends IBusinessApiRestfulGateway {

  private requestConfig: AxiosRequestConfig;
  private tokenManager: ITokenManager;

  constructor(
    httpService: HttpService,
    gateway: IBusinessGateway,
    private readonly config: ConfigService,
  ) {
    super(httpService, gateway);

    this.tokenManager = gateway.tokenManager;
    this.requestConfig = {
      method: 'post',
      maxBodyLength: Infinity,
      headers: {
        'Content-Type': 'application/json'
      }
    }
  }

  /**
   * @desc Obtener todas las sucursales que estan activas
   */
  async getBranchList(): Promise<CatalogBranchType[]> {

    const payloadCatalog: PayloadCatalogType = {
      listName: "sucursal",
      includeDefinition: false,
      includeInactive: false
    }

    const data = JSON.stringify(payloadCatalog);

    this.requestConfig.headers['token'] = this.tokenManager.getToken();

    const responseData = await firstValueFrom(
      this.httpService.post(this.config.get("CATALOG_API") + "list", data, this.requestConfig).pipe(
        map((response) => {
          return response.data;
        }),
      ),
    );

    const branches = orderBy(responseData?.items as CatalogBranchType[] ?? [], cbt => +cbt.code, "asc");
    return branches;
  }

  /**
  * @desc Obtener datos del RNC solicitado
  */
  async getDgiiRnc(rnc: string): Promise<CatalogDgiiRncType> {

    const payloadCatalog: PayloadCatalogType = {
      listName: "dgii_rnc",
      includeDefinition: true,
      includeInactive: false,
      filters: {
        operations: [
          {
            field: "Code",
            operator: "=",
            value: rnc
          }
        ]
      }
    }

    const data = JSON.stringify(payloadCatalog);

    this.requestConfig.headers['token'] = await this.tokenManager.getToken();

    const responseData = await firstValueFrom(
      this.httpService.post(this.config.get("CATALOG_API") + "list", data, this.requestConfig).pipe(
        map((response) => {
          return response.data;
        }),
      ),
    );

    const [infoRnc]: CatalogDgiiRncType[] = responseData?.items ?? [];
    return infoRnc;
  }

  /**
   * @desc Obtener todas las ciudades que estan activas
   */
  async getCityList(): Promise<CatalogCityType[]> {
    const payloadCatalog: PayloadCatalogType = {
      listName: "ciudad",
      includeDefinition: false,
      includeInactive: false
    }

    const data = JSON.stringify(payloadCatalog);

    this.requestConfig.headers['token'] = this.tokenManager.getToken();

    const responseData = await firstValueFrom(
      this.httpService.post(this.config.get("CATALOG_API") + "list", data, this.requestConfig).pipe(
        map((response) => {
          return response.data;
        }),
      ),
    );

    const cities = orderBy(responseData?.items as CatalogCityType[] ?? [], cbt => +cbt.code, "asc");
    return cities;
  }


  /**
   * @desc Obtener todos los sectores que esten activos
   */
  async getDistrictList(cityCode: string): Promise<CatalogDistrictType[]> {
    const payloadCatalog: PayloadCatalogType = {
      listName: "sector",
      includeDefinition: true,
      includeInactive: false,
      filters: {
        operations: [
          {
            field: "ciudad_code",
            operator: "=",
            value: cityCode
          }
        ]
      }
    }

    const data = JSON.stringify(payloadCatalog);

    this.requestConfig.headers['token'] = this.tokenManager.getToken();

    const responseData = await firstValueFrom(
      this.httpService.post(this.config.get("CATALOG_API") + "list", data, this.requestConfig).pipe(
        map((response) => {
          return response.data;
        }),
      ),
    );

    const districts = orderBy(responseData?.items as CatalogDistrictType[] ?? [], cbt => +cbt.name, "asc");
    return districts;
  }
}

export const ApapApiRestfulGatewayProviderFactory = {
  provide: IBusinessApiRestfulGateway,
  useClass: ApapApiRestfulGateway
};
