import { INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { DocumentBuilder, SwaggerCustomOptions, SwaggerModule } from "@nestjs/swagger";
import { SWAGGER, SWAGGER_TOKEN_NAME } from "@ms-encf-mancof/business";


export default function setInitialSwagger(app: INestApplication, globalPrefix: string) {
  const configService = app.get(ConfigService);
  /* Comportamiento productivo predeterminado, a menos que sea literalmente 'false' */
  const isProduction = configService.get("PRODUCTION") != 'false';
  /* No habilita Swagger en ambiente productivo */
  if (isProduction)
    return;

  const optionSwagger = new DocumentBuilder()
    .setTitle(configService.get("APP_NAME"))
    .setDescription(configService.get("APP_DESCRIPTION"))
    .setVersion(configService.get("APP_VERSION"))
    .addSecurityRequirements(SWAGGER_TOKEN_NAME)
    .addGlobalParameters({
      in: 'header',
      name: SWAGGER.HEADER_NAME,
      content: {
        'application/json': {
          schema: {
            type: 'boolean',
            example: true,
          },
        },
      },
      description: 'Este parámetro es de solo lectura y no debe modificarse.',
    })
    .build();

  const customSwaggerOptions: SwaggerCustomOptions = { 
    swaggerOptions: { 
      displayRequestDuration: true 
    }
  };

  const document = SwaggerModule.createDocument(app, optionSwagger);

  SwaggerModule.setup(globalPrefix, app, document, customSwaggerOptions);
}
