import mysql from 'mysql2/promise';

export function mysqlOptions(env = process.env) {
  const required = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
  if (required.some(key => typeof env[key] !== 'string' || !env[key].length)) {
    throw new Error('Managed MySQL is not configured: all five DB_* values are required.');
  }
  const port = Number(env.DB_PORT);
  if (!/^\d+$/.test(env.DB_PORT) || !Number.isInteger(port) || port < 1 || port > 65535) throw new Error('DB_PORT must be a valid port.');
  const limit = Number(env.MYSQL_POOL_LIMIT || 4);
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) throw new Error('MYSQL_POOL_LIMIT must be between 1 and 20.');
  if (env.MYSQL_TLS && !['required', 'platform'].includes(env.MYSQL_TLS)) throw new Error('MYSQL_TLS must be required or platform.');
  return {
    host: env.DB_HOST, port, database: env.DB_NAME, user: env.DB_USER, password: env.DB_PASSWORD,
    connectionLimit: limit, maxIdle: limit, idleTimeout: 60000, waitForConnections: true, queueLimit: 20,
    connectTimeout: 10000, enableKeepAlive: true, charset: 'utf8mb4', timezone: 'Z', dateStrings: true,
    multipleStatements: false, supportBigNumbers: true, bigNumberStrings: true,
    ...(env.MYSQL_TLS === 'required' ? { ssl: { rejectUnauthorized: true, ...(env.MYSQL_SSL_CA ? {ca: env.MYSQL_SSL_CA.replace(/\\n/g, '\n')} : {}) } } : {}),
  };
}
export function createMysqlPool(env = process.env) { return mysql.createPool(mysqlOptions(env)); }
