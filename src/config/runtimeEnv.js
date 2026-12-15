/** Variables de entorno provistas por Vite.
 * Jest sustituye solamente este módulo por uno de pruebas, sin tocar la app real.
 */
export const runtimeEnv = import.meta.env ?? {};
