import { UseCls } from 'nestjs-cls';
import { v4 } from 'uuid';

export const RpcContext = () => {
  return (target: any, key: string, descriptor: PropertyDescriptor) => {
    // Tu lógica personalizada para configurar el contexto aquí
    const setup = (cls, payload) => {
      const headers = payload?.headers || {};
      // Verifica si "payload.headers.codeUser" existe
      const username = headers.codigoUsuario ?? headers.codeUser ?? headers.userCode ?? headers.user;
      if (username) {
        cls.set(`identity`, {
          username,
        });
      }
    };

    // Configura las opciones generales (por ejemplo, `generateId`)
    const useClsOptions = {
      resolveProxyProviders: true,
      setup,
      generateId: true,
      idGenerator(payload) {
        return v4();
      },
    };

    // Genera el decorador @UseCls con las opciones configuradas
    const clsDecorator = UseCls(useClsOptions);

    // Aplica el decorador a la función original
    clsDecorator(target, key, descriptor);

    const { name, ...value } = descriptor.value;

    // Establece el nombre de la función original en la nueva función generada
    const descr = Object.assign(value, { name: key });

    return descr;
  };
};
