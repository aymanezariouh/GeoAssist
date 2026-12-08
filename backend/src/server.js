import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";

const port = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`GeoAssist API listening on http://localhost:${port}`);
    });
  } catch (error) {
    console.log("errore in conection with db");
    process.exit(1);
  }
}
startServer();
