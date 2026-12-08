import { CatalogBranchType, CatalogCityType, CatalogDistrictType, IBusinessApiRestfulGateway } from '../../../libs/business/src/lib/infra';
import { Provider } from "@nestjs/common";

export const IBusinessApiRestfulGatewayProviderFake = {
  provide: IBusinessApiRestfulGateway,
  useFactory() {
    return {
      async getBranchList(): Promise<CatalogBranchType[]> {
        return [];
      },
      async getDgiiRnc(rnc) {
        if (rnc == "invalid")
          return undefined;

        return {
          code: rnc
        }
      },
      async getCityList(): Promise<CatalogCityType[]> {
        return [];
      },
      async getDistrictList(cityCode: string): Promise<CatalogDistrictType[]> {
        return [];
      },
    }
  },
} as Provider
