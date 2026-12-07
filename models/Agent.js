const mongoose = require("mongoose")

const agentSchema = new mongoose.Schema({
    name : {
        type: String,
    required: true},
    employeeId: {
    type: String,
    required: true,
    unique: true
},
    active :{type : Boolean,
    default: true }
})

const Agent = mongoose.model("Agent" , agentSchema)

module.exports = Agent