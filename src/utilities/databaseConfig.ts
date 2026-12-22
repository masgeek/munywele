/**
 * PostgreSQL settings from separate variables. They are handed to the driver as
 * individual fields, so a password may contain any character without URL encoding.
 */
export const databaseConfig = () => ({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_DATABASE || 'munywele',
  user: process.env.DB_USERNAME || 'munywele',
  password: process.env.DB_PASSWORD || '',
})
