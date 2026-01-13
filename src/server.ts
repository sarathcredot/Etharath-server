import app from './app';
import connectDB from './config/database';
import dns from "dns"
dns.setDefaultResultOrder("ipv4first");


const PORT:any = process.env.PORT || 5000;

connectDB()

app.listen((PORT), () => {
  console.log(`Server running on port ${PORT}`);
});

