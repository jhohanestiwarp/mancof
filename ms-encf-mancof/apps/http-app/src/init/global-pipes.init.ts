import { INestApplication, ValidationPipe } from "@nestjs/common";

export default function setInitialGlobalPipes(app: INestApplication) {
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
          transform: true,
        })
    );
}
