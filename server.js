const express = require("express");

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


app.listen(port, () =>{
    console.log(`server is running on port ${port} `)
})