const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
require("dotenv").config();
 
const version = require("./app/utils/version.json");
const helmet = require("helmet");
const connectDB =require("./app/config/connectionConfig")
 

const leadRoute = require("./app/routes/leadRoute")
 

const dotenv = require("dotenv");
const app = express();
const PORT = process.env.PORT || 6000;

const vrsn = version.vrsnNo;



app.use(express.json({ limit: '400mb' }));
app.use(express.urlencoded({ limit: '400mb', extended: true }));
app.use(helmet());

 

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.options("*", cors());

app.get("/", (req, res) => {
  res.status(200).json(`${version} `);
});
 

 app.use("/api", leadRoute);



app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
connectDB()
});

