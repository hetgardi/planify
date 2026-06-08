import connectionPool from "./mysql/client";

async function test() {
  try {
    const [rows] = await connectionPool.query("SHOW TABLES");
    console.log("Tables in database:", rows);
    process.exit(0);
  } catch (error) {
    console.error("Error connecting or querying database:", error);
    process.exit(1);
  }
}

test();
