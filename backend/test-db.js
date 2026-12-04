
const pool = require("./db");

async function testDatabase() {
    try {
        const result = await pool.query(
            "SELECT current_database() AS database_name"
        );

        console.log("Database connected successfully!");
        console.log("Database:", result.rows[0].database_name);

    } catch (error) {
        console.log("Database connection failed!");
        console.log(error.message);

    } finally {
        await pool.end();
    }
}

testDatabase();
