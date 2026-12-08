import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ClsService } from 'nestjs-cls';


@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly cls: ClsService
  ) { }

  @Get('permissions')
  async permissions() {

    const result = await this.cls.get("permissions");
    return result;
  }
}
