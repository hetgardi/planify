import mysql from "mysql2/promise";
import { env } from "../../config";

const connectionPool = mysql.createPool({
  host: env.DATABASE_HOST,
  user: env.DATABASE_USER,
  password: env.DATABASE_PASSWORD,
  database: env.DATABASE_NAME,
  port: env.DATABASE_PORT,

  connectionLimit: 10, // Maximum number of connections
  waitForConnections: true,
  queueLimit: 0, // No limit on query queue
  maxIdle: 10, // max idle connections, the default value is the same as `connectionLimit`
  idleTimeout: 60000, // idle connections timeout, in milliseconds, the default value 60000
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  dateStrings: true
});

//  if some error occures in db connection then close the server
(async () => {
  try {
    const connection = await connectionPool.getConnection();
    console.log("MySQL connected successfully");
    connection.release();
  } catch (err: any) {
    console.error("Failed to connect to MySQL:", err.message);
    process.exit(1);
  }
})();

export default connectionPool;
