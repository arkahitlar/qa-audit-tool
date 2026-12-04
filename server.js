const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();


const app = express();



const agents = [
    { id: 1, name: "Shyama" },
    { id: 2, name: "Rama" },
    { id: 3, name: "Sudhama" }
];

const port = 3000

app.get("/", (req,res) => {
    res.send("QA audit tool running")

})
app.get("/agents", (req,res) => {
    res.json(agents)

})
app.use( (req,res) => {
    res.status(404).send("404-request not found")
})

async function startServer() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        console.log("MongoDB connected successfully!");

        app.listen(port, () => {
            console.log(`Server is running on port ${port}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
        process.exit(1);
    }
}

startServer();

