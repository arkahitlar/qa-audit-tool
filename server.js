const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const Agent = require("./models/Agent");

const app = express();

app.use(express.json())



const port = 3000

app.get("/", (req,res) => {
    res.send("QA audit tool running")

})
app.get("/agents", async (req,res) => {

    try{
     
     const data = await Agent.find()
    res.json(data)

    }
    catch(error) {
       res.status(500).json({
        message : "Unable to fetch the data"
       })
    }
})

app.post("/agents", async (req, res) => {
         
    try {

        const data = req.body
        const newAgent = await Agent.create(data)
        res.status(201).json({
            message : "agent has been successfully created",
            agent : newAgent
        })


    }

    catch(error){
        res.status(500).json({
            message : "Unable to create agent"
        })
    }


});
app.patch("/agents/:employeeId", async (req, res) => {

    try {

        
        const empID = req.params.employeeId

        const newData = req.body
        
        const updatedAgent = await Agent.findOneAndUpdate({ employeeId: empID },
    { $set: newData },
    { new: true })
        res.status(200).json( {
            message : "Value successfullly updated",
            agent : updatedAgent
        })
    } catch (error) {
        res.status(500).json({
            message: "Unable to update agent"
        });
    }

});

app.delete("/agents/:employeeId", async (req, res) => {
    try {

        
         const empId = req.params.employeeId
        
        const deletedAgent = await Agent.findOneAndDelete({
         employeeId: empId
         });
        
        if(! empId){
           return res.status(404).json({
            message : "Agent did not found"
           })
        res.status(200).json({
            message : "Agent has been deleted",
            agent : empId
        }) 
           
        }
        // 4. Return a success response

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete agent"
        });
    }
});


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
