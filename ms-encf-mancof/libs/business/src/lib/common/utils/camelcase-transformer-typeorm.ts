import _ from "lodash";

/**
 * @desc Converts string to camel case
 *
 * Foo Bar => fooBar
 * \_\_FOO_BAR\_\_ => fooBar
 * --foo-bar-- => fooBar
 */
export const CamelCaseTransformerTypeorm = {
  to(value: string): string {
    if (value) {
      return _.camelCase(value.trim());
    }
    return value;
  },
  from(value: string): string {
    return _.camelCase(value.trim());
  },
}
