const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();
const Agent = require("./models/Agent");
const User = require("./models/User");

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);

  await User.deleteMany({});

  const hash = await bcrypt.hash("demo@1234", 10);

  const rama = await Agent.findOne({ employeeId: "EMP101" });
  const shyama = await Agent.findOne({ employeeId: "EMP102" });
  const sudhama = await Agent.findOne({ employeeId: "EMP103" });

  await User.create([
    { username: "auditor1", passwordHash: hash, role: "auditor" },
    { username: "rama", passwordHash: hash, role: "agent", agent: rama._id },
    {
      username: "shyama",
      passwordHash: hash,
      role: "agent",
      agent: shyama._id,
    },
    {
      username: "sudhama",
      passwordHash: hash,
      role: "agent",
      agent: sudhama._id,
    },
  ]);
  console.log("Seeded 4 users");
  await mongoose.disconnect();
}
seed();
