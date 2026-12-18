export function isDesignLabEnabled(
  isDev: boolean = typeof __DEV__ !== 'undefined' ? __DEV__ : false,
  envFlag: string | undefined = process.env.EXPO_PUBLIC_DESIGN_LAB
): boolean {
  return Boolean(isDev || envFlag === '1');
}
