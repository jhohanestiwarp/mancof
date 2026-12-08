import { SetMetadata } from "@nestjs/common";

export const XmlDef = function (name: string, options?: { wrap: string[], prefix?: string, minLength?: number }) {

  return (target: Object, propertyKey: string | symbol) => {
    SetMetadata('xml-options', { name, ...options });
    SetMetadata('xml-element', `<${name}>${options?.prefix ?? ""}${target[propertyKey]}</${name}>`);
  }
};
