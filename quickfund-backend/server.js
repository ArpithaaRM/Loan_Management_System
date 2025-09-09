import dotenv from "dotenv";
import connectDB from "./config/db.js";  
import app from "./app.js";             
import emailRoutes from './routes/emailRoutes.js';

dotenv.config();

connectDB();

//routes
app.use('/api/email', emailRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
