export type PayloadEmail = {
    System: string;
    Destinataries: string[];
    PerfilNotification: string;
    Body: {
        "@template": string;
    }
}

export type ContactabilityResponse = {
    System: string;
    Destinataries: string[];
    PerfilNotification: string;
    Body: Record<string, any>;
}