import dotenv from "dotenv";

import connectDB from "./config/index.js";
import app from "./app.js";
dotenv.config();

connectDB()
  .then(() => {
    // Start the Express server on the port defined in environment variables or default to 8000
    app.listen(process.env.PORT || 8001, () => {
      console.log(`Server is running at port : ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    // Log an error message if the connection to MongoDB fails
    console.log("MONGO DB CONNECTION FAILED!!!", err);
  });
