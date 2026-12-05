const mongoose = require("mongoose")

const agentSchema = new mongoose.Schema({
    name : String,
    employeeId: {
    type: String,
    required: true,
    unique: true
},
    qualityScore : Number,
    aht : Number,
    active : Boolean
})

const Agent = mongoose.model("Agent" , agentSchema)

module.exports = Agent