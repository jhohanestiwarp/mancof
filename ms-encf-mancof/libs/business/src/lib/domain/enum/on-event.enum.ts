
export enum OnEventEnum {
  SEQUENTIAL_NOTIFICATIONS = "SequentialService.notifications",
  EMAIL_SEND = "EmailSenderService.send",
  SEQUENTIAL_ON_THRESHOLD = "SequentialService.onThreshold",
  ECF_BUILD_AND_SEND_XML = "EcfService.buildAndSendXml",
  MASTER_DATA_TC = "MasterDataTcEventManager.batchEvent",
  MASTER_DATA_TC_RESPONSE = "MasterDataTcEventManager.batchEventResponse",
}
