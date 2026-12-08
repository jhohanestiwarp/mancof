import {
  EventManagerService,
  IEncryptor,
} from '@ms-encf-mancof/business';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ClientRMQ,
  RmqOptions,
  RmqRecordBuilder,
} from '@nestjs/microservices';
import { isNil } from 'lodash';
import { ClsService } from 'nestjs-cls';
import { Observable, defer, mergeMap } from 'rxjs';
import { v4 } from 'uuid';
import {connect, Connection} from 'amqplib';

type DataPayloadType = {
  data: any;
  headers: {
    token: string;
  };
}

export interface RMQClientProxy extends ClientRMQ {
  getChannel?(callback?: <TType>(channel: TType) => void): any;
}

@Injectable()
export class ApapRMQClientProxy extends ClientRMQ implements RMQClientProxy {
  readonly isEncrypt: boolean;
  readonly encryptor: IEncryptor;
  private connectionAmqp: Connection;
  private queueName: string;

  constructor(
    protected readonly options: RmqOptions['options'],
    private readonly ems: EventManagerService,
    private readonly config: ConfigService,
    private readonly cls: ClsService
  ) {

    super(options);

    this.isEncrypt =
      this.config.get('ENVIRONMENT') != 'local' ||
      this.config.get('NO_ENCRYPT') !== 'true';

    const { encryptor } = this.ems;
    this.encryptor = encryptor!;
    this.queueName = options.queue;
  }

  getChannel(callback?: <TType>(channel: TType) => void): any {
    callback?.call(this, this.channel);
    return this.channel;
  }

  override send<TResult = any, TInput = any>(pattern: any, dataToSend: TInput, headers: Record<string, string> = {}): Observable<TResult> {
    const source = this.messageQueue<TResult, TInput>("send", dataToSend, pattern, headers);
    return source;
  }

  override emit<TResult = any, TInput = any>(pattern: any, dataToSend: TInput, headers: Record<string, string> = {}): Observable<TResult> {

    const source = this.messageQueue<TResult, TInput>("emit", dataToSend, pattern, headers);
    return source;
  }

  private messageQueue<TResult = any, TInput = any>(method: 'emit' | 'send', dataToSend: TInput, pattern: any, headers: any = {}): Observable<TResult> {
    if (isNil(pattern) || isNil(dataToSend)) {
      (dataToSend as any) = {};
    }

    return defer(async () => {

      let input: any = dataToSend;
      const user = this.cls.get('username') || this.config.get('APP_NAME');

      if (!input.user) {
        input.user = user;
      }

      input = await this.encrypt(input);

      const token = await this.ems.refreshToken();

      const xMessageTtl = headers?.['expiration'] ? { 'expiration': headers['expiration'] } : {};
      if(headers?.['expiration']){
        delete(headers['expiration']);
      }

      const message: DataPayloadType = {
        data: input,
        headers: {
          token: token!,
          ...headers
        }
      };
      
      const msgBuilder = new RmqRecordBuilder<DataPayloadType>(message);
      const data = msgBuilder
        .setOptions({
          messageId: v4(),
          ...xMessageTtl
        })
        .build();

      // console.log("Test =>", data)

      return super[method](pattern, data)
      // aqui un pipe que desencripte;
    }).pipe(mergeMap((value) => value));
  }

  decrypt(data: any): any {
    try {
      const result = this.encryptor.decrypt(data);
      return result;
    } catch (cause) {
      return cause;
    }
  }

  private async encrypt(dataToSend) {
    const isEncrypt = this.isEncrypt;

    if (isEncrypt == false) {
      return dataToSend;
    }

    const encryptor = this.encryptor;

    const encrypted = await encryptor.encrypt(dataToSend);
    return encrypted;
  }

  /// Conexion al RabbitMQ 
  public async connectAmq(){

    try{
      this.connectionAmqp = await connect(this.config.get("EVENT_MNG_URL"));
    }catch(err){
      // Logger
      console.error("Conectando a RabbitMQ con ", err);
    }
  }

  //Enviar mensaje
  public async sendAmq(msg: any){

    let sent = false;
    try{
      if(!this.connectionAmqp){
        await this.connectAmq();
      }
      const channel = await this.connectionAmqp.createChannel();
      await channel.assertQueue(this.queueName);
      const encryptMsg = await this.encrypt(msg);
      sent = channel.sendToQueue(this.queueName, Buffer.from(encryptMsg));
      await channel.close();
    }catch(err){
      console.error("Error enviando mensaje a la cola", err);
    }

    return sent;
  }

  // Obtener messageCount y los mensajes del queue
  public async getMsg(queueIn:string = null) : Promise<any>{

    let msgData = {
      messageCount: 0,
      data: null
    };
    
    try{
      if(!this.connectionAmqp){
        await this.connectAmq();
      }
      const channel = await this.connectionAmqp.createChannel();
      const message = await channel.get(queueIn ?? this.queueName, {noAck: false});
      if(message != false){
        msgData.messageCount = message.fields.messageCount;
        msgData.data = this.decrypt(message.content.toString('utf8'));
        await channel.ack(message);
      }
      await channel.close();
    }catch(err){
      console.error("Error obteniendo mensaje de la cola", err);
    }finally{
        return msgData;
    }
  }

  // Obtener informacion del queue
  public async getQueueInfo(queueIn: string = null){

    let queueInfo = null;
    try{
      if(!this.connectionAmqp){
        await this.connectAmq();
      }
      const channel = await this.connectionAmqp.createChannel();
      queueInfo = await channel.checkQueue(queueIn ?? this.queueName);
        await channel.close();
    }catch(err){
      console.log("Error al obtener informacion del channel", err);
    }

    return queueInfo;
  }

  // Obtener todos los mensajes del queue
  public async getAllMessages(patternIn: string, queueIn:string = null): Promise<any[]>{

    let MessageQueues = [];
    try{
      if(!this.connectionAmqp){
        await this.connectAmq();
      }

      const channel = await this.connectionAmqp.createChannel();
      const assert = await channel.assertQueue(queueIn ?? this.queueName);
      
      let messagesCounter = 0;
      let messages = [];
      if(assert.messageCount == 0){
        return messages;
      }

      let patternData = null;
      let message = null;
      MessageQueues = await new Promise( (resolve, reject) => {
        try{
          channel.consume(this.queueName, async (msg) => {
            messagesCounter++;
            patternData = JSON.parse(msg.content.toString('utf8'));
            
            if(patternData?.pattern == patternIn && patternData?.data?.data){
              message = this.decrypt(patternData?.data?.data);
              messages.push(message);
            }
            
            if(messagesCounter >= assert.messageCount){
              try{
                await channel.close();
              }finally{
                resolve(messages);
              }
            }
          }, { noAck: false});
        }catch(e){
          resolve(messages);
        }
      });
    }finally{
      return MessageQueues;
    }
  }
}
