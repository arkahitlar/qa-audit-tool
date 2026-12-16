const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();
const Agent = require("./models/Agent");
const parameterScores = require("./config/scoring.js");
const auditForm = require("./models/Audit");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(express.json());
app.use(express.static("public"));

const port = process.env.PORT || 3000;

app.get("/agents", requireAuth, requireRole("auditor"), async (req, res) => {
  try {
    const data = await Agent.find();
    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch the data",
    });
    console.error(error);
  }
});

app.post("/agents", requireAuth, requireRole("auditor"), async (req, res) => {
  try {
    const data = req.body;
    const newAgent = await Agent.create(data);
    res.status(201).json({
      message: "agent has been successfully created",
      agent: newAgent,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to create agent",
    });
    console.error(error);
  }
});
app.patch(
  "/agents/:employeeId",
  requireAuth,
  requireRole("auditor"),
  async (req, res) => {
    try {
      const empID = req.params.employeeId;

      const newData = req.body;

      const updatedAgent = await Agent.findOneAndUpdate(
        { employeeId: empID },
        { $set: newData },
        { new: true },
      );
      if (updatedAgent === null) {
        return res.status(404).json({ message: "Agent not found" });
      }

      res.status(200).json({
        message: "Value successfully updated",
        agent: updatedAgent,
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to update agent",
      });
      console.error(error);
    }
  },
);

app.post("/audits", requireAuth, requireRole("auditor"), async (req, res) => {
  try {
    if (!req.body.parameters) {
      return res.status(400).json({ message: "Invalid Audit data" });
    }
    const ID = req.body.agent;
    const agent = await Agent.findById(ID);
    if (agent === null) {
      return res.status(404).json({ message: "Agent not found" });
    }
    const total = calculateTotal(
      req.body.parameters,
      req.body.fatal,
      req.body.ztp,
    );

    const auditData = {
      agent: req.body.agent,
      tl: req.body.tl,
      auditor: req.body.auditor,
      callId: req.body.callId,
      callDate: req.body.callDate,
      parameters: {
        greeting: req.body.parameters.greeting,
        acknowledgement: req.body.parameters.acknowledgement,
        sentenceFormation: req.body.parameters.sentenceFormation,
        empathy: req.body.parameters.empathy,
        fumbling: req.body.parameters.fumbling,
        longPauses: req.body.parameters.longPauses,
        deadAir: req.body.parameters.deadAir,
        resolution: req.body.parameters.resolution,
        closing: req.body.parameters.closing,
      },
      fatal: req.body.fatal,
      ztp: req.body.ztp,
      aoi: req.body.aoi,

      total: total,
    };

    const audit = await auditForm.create(auditData);
    res.status(201).json({
      message: "Audit record saved",
      audit: audit,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Invalid Audit data" });
    }
    res.status(500).json({ message: "Unable to create audit" });
    console.error(error);
  }
});

app.get("/audits", requireAuth, requireRole("auditor"), async (req, res) => {
  try {
    const audits = await auditForm.find().populate("agent");
    res.json(audits);
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch audits" });
    console.error(error);
  }
});

app.get("/agents/:employeeId/audits", requireAuth, async (req, res) => {
  try {
    const employee = req.params.employeeId;
    const period = req.query.period;
    const arr = ["week", "month", "year"];
    if (!arr.includes(period)) {
      return res.status(400).json({ message: "Invalid period" });
    }
    const agent = await Agent.findOne({ employeeId: employee });

    if (agent === null) {
      return res.status(404).json({ message: "Agent not found" });
    }
    if (req.user.role === "agent" && req.user.agent !== agent._id.toString()) {
      return res.status(403).json({ message: "Not Allowed" });
    }

    const now = new Date();
    let start;
    if (period === "week") {
      start = new Date();
      start.setDate(start.getDate() - 7);
    } else if (period === "month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      start = new Date(now.getFullYear(), 0, 1);
    }
    const audits = await auditForm
      .find({ agent: agent._id, auditDate: { $gte: start } })
      .sort({ auditDate: -1 });

    res.status(200).json({ message: "Audits fetched", audits: audits });
  } catch (error) {
    res.status(500).json({ message: "Unable to fetch audits" });
    console.error(error);
  }
});

app.delete(
  "/agents/:employeeId",
  requireAuth,
  requireRole("auditor"),
  async (req, res) => {
    try {
      const empId = req.params.employeeId;

      const deletedAgent = await Agent.findOneAndDelete({
        employeeId: empId,
      });

      if (deletedAgent === null) {
        return res.status(404).json({
          message: "Agent not found",
        });
      }
      res.status(200).json({
        message: "Agent has been deleted",
        agent: empId,
      });
    } catch (error) {
      res.status(500).json({
        message: "Unable to delete agent",
      });
      console.error(error);
    }
  },
);

app.post("/login", async (req, res) => {
  try {
    const userName = req.body.username;
    const passWord = req.body.password;

    const user = await User.findOne({ username: userName });

    if (user === null) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    const compare = await bcrypt.compare(passWord, user.passwordHash);

    if (!compare) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    let employeeId = null;
    if (user.role === "agent") {
      const agent = await Agent.findById(user.agent);
      employeeId = agent.employeeId;
    }

    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
        agent: user.agent,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );
    res
      .status(200)
      .json({ token: token, role: user.role, employeeId: employeeId });
  } catch (error) {
    res.status(500).json({ message: "User unable to login" });
    console.error(error);
  }
});

app.use((req, res) => {
  res.status(404).send("404-request not found");
});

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

function calculateTotal(parameters, fatal, ztp) {
  if (fatal || ztp) {
    let total = 0;
    return total;
  } else {
    let total = 100;
    for (const parameter in parameterScores) {
      if (parameters[parameter] === false) {
        total = total - parameterScores[parameter];
      }
    }
    return total;
  }
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Login required" });
  }
  const token = authHeader.split(" ")[1];
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({ message: "Not Allowed" });
    }
    next();
  };
}
