const sql = require('msnodesqlv8');
const connectionString = "Server=localhost;Database=ventas_locas;Trusted_Connection=Yes;Driver={ODBC Driver 17 for SQL Server}";
sql.query(connectionString, "SELECT 1 as test", (err, rows) => {
    if (err) {
        console.error("Error details:", err);
    } else {
        console.log("Success:", rows);
    }
});
