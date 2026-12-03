/**
 * webProps — spread onto React Native primitives so the same components
 * work on web (react-native-web honours `className`) without failing
 * TypeScript's View prop checks on native.
 */

export function webProps(className?: string): Record<string, unknown> {
  return className ? { className } : {};
}