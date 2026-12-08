import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function CustomValidate(property: (value: any, object: Object) => boolean, validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'customValidate',
      target: object.constructor,
      propertyName: propertyName,
      constraints: [property],
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const [relatedProperty] = args.constraints;
          const relatedValue = relatedProperty(value, args.object);

          // Aquí debes usar la condición proporcionada en la función property()
          return relatedValue === true;
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} no cumple la condición de validación`;
        },
      },
    });
  };
}
