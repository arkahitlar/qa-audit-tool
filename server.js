const express = require("express");
const mongoose = require("mongoose");
const Agent = require("./models/Agent.js");
const auditForm = require("./models/Audit.js");
const User = require("./models/User.js");
const parameterScores = require("./config/scoring.js");
require("dotenv").config();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(express.json());
app.use(express.static("public"));

const port = process.env.PORT || 3000;

app.get("/agents", requireAuth, requireRole("auditor"), async (req, res) => {
  try {
    const agents = await Agent.find();
    res.json(agents);
  } catch (error) {
    res.status(500).json({ message: "Unable to get agents" });
    console.error(error);
  }
});

app.post("/agents", requireAuth, requireRole("auditor"), async (req, res) => {
  try {
    const agentData = { name: req.body.name, employeeId: req.body.employeeId };

    const newAgent = await Agent.create(agentData);

    res
      .status(201)
      .json({ message: "New agent has been created", agent: newAgent });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid agent data" });
    }
    res.status(500).json({ message: "Unable to create agents" });
    console.error(error);
  }
});

app.patch(
  "/agents/:employeeId",
  requireAuth,
  requireRole("auditor"),
  async (req, res) => {
    try {
      const employeeId = req.params.employeeId;

      const data = {};

      if (req.body.name !== undefined) data.name = req.body.name;
      if (req.body.active !== undefined) data.active = req.body.active;

      const newData = await Agent.findOneAndUpdate(
        {
          employeeId: employeeId,
        },
        { $set: data },
        { new: true },
      );

      if (newData === null) {
        res.status(404).json({ message: "Unable to find agent details" });
        return;
      }
      res.status(200).json({ message: "Agent updated", agent: newData });
    } catch (error) {
      if (error.name === "ValidationError") {
        return res.status(400).json({ message: "Invalid agent data" });
      }
      res.status(500).json({ message: "Unable to patch agents" });
      console.error(error);
    }
  },
);

app.get("/audits", requireAuth, requireRole("auditor"), async (req, res) => {
  try {
    const audits = await auditForm.find().populate("agent");

    res.json(audits);
  } catch (error) {
    res.status(500).json({ message: "Unable to find audits " });
    console.error(error);
  }
});

app.get("/agents/:employeeId/audits", requireAuth, async (req, res) => {
  try {
    const emp = req.params.employeeId;
    const period = req.query.period;

    const arr = ["week", "month", "year"];

    if (!arr.includes(period)) {
      res.status(400).json({ message: "Invalid period" });
      return;
    }

    const agent = await Agent.findOne({ employeeId: emp });
    if (agent === null) {
      res.status(404).json({ message: "Employee doesn't exist" });
      return;
    }

    if (req.user.role === "agent" && req.user.agent !== agent._id.toString()) {
      res.status(403).json({ message: "Not allowed" });
      return;
    }

    const now = new Date();
    let start = new Date();
    if (period === "week") {
      start.setDate(start.getDate() - 7);
    } else if (period === "month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    } else {
      start = new Date(now.getFullYear(), 0, 1);
    }
    const audits = await auditForm
      .find({ agent: agent._id, auditDate: { $gte: start } })
      .sort({ auditDate: -1 });

    res
      .status(200)
      .json({ message: "Audits have been fetched", audits: audits });
  } catch (error) {
    res.status(500).json({ message: "Unable to find audits " });
    console.error(error);
  }
});

app.delete(
  "/agents/:employeeId",
  requireAuth,
  requireRole("auditor"),
  async (req, res) => {
    try {
      const agent = req.params.employeeId;

      const erase = await Agent.findOneAndDelete({ employeeId: agent });

      if (erase === null) {
        res.status(404).json({ message: "Agent does not exist" });
        return;
      }
      res.status(200).json({ message: "Agent has been deleted" });
    } catch (error) {
      res.status(500).json({ message: "Unable to delete agent" });
      console.error(error);
    }
  },
);

app.post("/audits", requireAuth, requireRole("auditor"), async (req, res) => {
  try {
    if (!req.body.parameters) {
      res.status(400).json({ message: "Invalid audit data" });
      return;
    }
    const id = req.body.agent;

    const agent = await Agent.findById(id);

    if (agent === null) {
      res.status(404).json({ message: "Unable to find agent" });
      return;
    }
    const total = calculateTotal(
      req.body.parameters,
      req.body.fatal,
      req.body.ztp,
    );
    const audit = {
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

    const auditData = await auditForm.create(audit);

    res
      .status(201)
      .json({ message: `audit save with score ${total}`, audit: auditData });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ message: "Invalid Audit data" });
    }
    res.status(500).json({ message: "Unable to post audits " });
    console.error(error);
  }
});

app.post("/login", async (req, res) => {
  try {
    const username = req.body.username;
    const password = req.body.password;
    const user = await User.findOne({ username: username });

    if (user === null) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
    }

    const compare = await bcrypt.compare(password, user.passwordHash);

    if (!compare) {
      res.status(401).json({ message: "Invalid username or password" });
      return;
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
      {
        expiresIn: "8h",
      },
    );

    res
      .status(200)
      .json({ token: token, role: user.role, employeeId: employeeId });
  } catch (error) {
    res.status(500).json({ message: "Unable to login" });
    console.error(error);
  }
});

app.use((req, res) => {
  res.status(404).send("404-request not found");
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Mongo DB connected successfully");
    app.listen(port, () => {
      console.log(`app started listening on port ${port}`);
    });
  } catch (error) {
    console.error("Unable to connect to database", error);
    process.exit(1);
  }
}

startServer();

function calculateTotal(parameters, fatal, ztp) {
  if (fatal || ztp) {
    return 0;
  }
  let total = 100;

  for (let parameter in parameterScores) {
    if (parameters[parameter] === false) {
      total = total - parameterScores[parameter];
    }
  }

  return total;
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ message: "login required" });
    return;
  }
  const token = authHeader.split(" ")[1];

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid web token" });
  }
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      res.status(403).json({ message: "You're not allowed" });
      return;
    }
    next();
  };
}
