import { MasterDataTC } from '../../domain';
import { MasterDataTCDto } from '../dtos';
import { InjectBaseServiceProviderFactory } from './inject-base-service.factory';

const InjectableServicesProviders = [
  InjectBaseServiceProviderFactory<MasterDataTC, MasterDataTCDto>(MasterDataTC),
];

export default InjectableServicesProviders;
