/**
 * Reads a variable when the code runs. Next.js replaces a literal
 * `process.env.NEXT_PUBLIC_*` with its build-time value; a computed key is left alone.
 * Server code only: the browser has no environment.
 */
export const runtimeEnv = (name: string): string | undefined => process.env[name]
