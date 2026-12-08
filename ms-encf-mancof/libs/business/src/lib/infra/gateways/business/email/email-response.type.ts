import { ContactabilityResponse } from "./payload-email.type"

export type EmailResponse = {
    headers: { 
      user: string;
    };
    tokenIsValid: boolean;
    data: {
        isSucceded: boolean;
        errors: any[];
        content: { 
          failed: any[] | any;
          succeded: ContactabilityResponse[];
        }
    }
}