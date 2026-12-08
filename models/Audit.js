
const mongoose = require ("mongoose")

const auditSchema = new mongoose.Schema({
    agent: { type: mongoose.Schema.Types.ObjectId, 
        ref: "Agent", 
        required: true 
    },

    tl : {
        type : String,
        required : true
    },
    auditor : {
        type : String,
        required : true 
    },
    callId : {
        type : String,
        required : true
    },
    callDate : {
        type : Date,
        required : true
    },
    auditDate : {
        type : Date,
        default : Date.now

    },
    parameters : {
        greeting : {
            type : Boolean,
            required : true
        },
  acknowledgement: {
            type : Boolean,
            required : true
        },
        sentenceFormation: {
            type : Boolean,
            required : true
        },
        empathy: {
            type : Boolean,
            required : true
        },
        fumbling : {
            type : Boolean,
            required : true
        },
        longPauses : {
            type : Boolean,
            required : true
        },
        deadAir : {
            type : Boolean,
            required : true
        },
        resolution : {
            type : Boolean,
            required : true
        },
        closing: {
            type : Boolean,
            required : true
        }

    },
fatal : {
    type : Boolean,
    default : false
},
ztp : {
   type : Boolean,
    default : false
},
aoi :{
    type : String,
    required : true
},
total : {
    type: Number,
    required: true,
    min: [0, 'Value cannot be less than 0'],
    max: [100, 'Value cannot exceed 100']
}


})

const auditForm = mongoose.model("Audit" , auditSchema )

module.exports = auditForm