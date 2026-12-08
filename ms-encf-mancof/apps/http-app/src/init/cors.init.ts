import { HttpException, HttpStatus } from "@nestjs/common";
import { CorsOptions, CorsOptionsDelegate } from "@nestjs/common/interfaces/external/cors-options.interface";

export default function setInitialCorsOptions(domains?: Array<string>): CorsOptions | CorsOptionsDelegate<any> {
    return {
        origin: function (origin, callback) {

            if(domains == null){
                callback(null, true);
            }else{
                if (!domains && domains.includes(origin)) {
                    callback(null, true);
                } else {
                    callback(new HttpException({
                        status: HttpStatus.UNAUTHORIZED,
                        error: 'Not allowed by CORS',
                    }, HttpStatus.UNAUTHORIZED));
                }
            }
        },
        allowedHeaders: [
            'Observe',
            'X-Requested-With',
            'X-HTTP-Method-Override',
            'Accept',
            'Content-Type',
            'Authorization',
        ],
        methods: ["GET", "PUT", "POST", "DELETE", "HEAD", "PATCH", "OPTIONS"],
        credentials: true,
    };
}