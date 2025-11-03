import mysql from 'mysql2/promise';
import type { Pool, RowDataPacket, ResultSetHeader } from 'mysql2/promise';

let pool: Pool | null = null;

export function getDbConfig() {
  return {
    host: process.env.DB_HOST || process.env.DBHOST || 'localhost',
    port: parseInt(process.env.DB_PORT || process.env.DBPORT || '3306'),
    user: process.env.DB_USER || process.env.DBUSER || 'root',
    password: process.env.DB_PASSWORD || process.env.DBPASSWORD || '',
    database: process.env.DB_NAME || process.env.DBDATABASE || 'indosaga',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
  };
}

export async function getDbPool(): Promise<Pool> {
  if (!pool) {
    const config = getDbConfig();
    console.log(`Connecting to MySQL database: ${config.user}@${config.host}:${config.port}/${config.database}`);
    pool = mysql.createPool(config);
    
    try {
      const connection = await pool.getConnection();
      console.log('✅ MySQL database connection successful');
      connection.release();
    } catch (error) {
      console.error('❌ MySQL connection failed:', error);
      throw error;
    }
  }
  return pool;
}

export async function query<T extends RowDataPacket[] | ResultSetHeader>(
  sql: string,
  params?: any[]
): Promise<T> {
  const connection = await getDbPool();
  const [rows] = await connection.execute<T>(sql, params);
  return rows;
}

export { RowDataPacket, ResultSetHeader };
