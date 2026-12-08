import { Transport } from "./transport";
import { Transport as Trans } from "@nestjs/microservices";

const EVENT_LOCAL = process.env.EVENT_LOCAL === 'true';
export const RPC_EVENT_PATTERNS_SUFFIX = EVENT_LOCAL ? `__${process.env.MQ_APPLICATION_NAME}__LOCAL`: '';

const default_common = {
    transport: Transport.APAP_CUSTOM_RMQ,
    extras: {
        /**
         * deshabilita los patterns con Transport.APAP_CUSTOM_RMQ
         */
        disabled: false
    }
}

export const RPC_EVENT_PATTERNS = {
  ENCF_MANCOF_MASTER_DATA_TC_RESPONSE: {
    isEventHandler: true,
    pattern: 'ENCF_MANCOF_MASTER_DATA_TC_RESPONSE',
    ...default_common,
  },
  GET_NCF: {
    pattern: 'GET_NCF',
    ...default_common,
    transport: Trans.RMQ,
  },
  SEND_BATCH_FROM_MANCOF: {
    isEventHandler: true,
    pattern: `SEND_BATCH_FROM_MANCOF`,
    ...default_common,
    transport: Trans.RMQ,
  },
  VERIFY_SENT_BATCHES: {
    isEventHandler: true,
    pattern: `VERIFY_SENT_BATCHES`,
    ...default_common,
    transport: Trans.RMQ,
  },
}

for (const key in RPC_EVENT_PATTERNS) {
    if (Object.prototype.hasOwnProperty.call(RPC_EVENT_PATTERNS, key)) {
        const message = RPC_EVENT_PATTERNS[key];

        const suffix = `${message.isEventHandler == true ? RPC_EVENT_PATTERNS_SUFFIX : ""}`;

        if(message.isEventHandler == true && RPC_EVENT_PATTERNS_SUFFIX.length > 0 && message.transport == Trans.RMQ && message.extras?.disabled == false){
            message.pattern = `${message.pattern}${suffix}`;
            continue;
        }

        if (message.transport != Transport.APAP_CUSTOM_RMQ || message.extras?.disabled == true){
            continue;
        }

        const preffix = `${message.isEventHandler != true ? process.env.MQ_APPLICATION_NAME + "::" : ""}`;
        message.pattern = `${preffix}${message.pattern}${suffix}`;
    }
}
