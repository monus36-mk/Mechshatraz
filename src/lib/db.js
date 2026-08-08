import fs from "fs";
import path from "path";
import mongoose from "mongoose";

const JSON_DB_PATH = path.join(process.cwd(), "src/lib/db.json");

// Connect to MongoDB if MONGODB_URI exists, else use local JSON
const isMongoEnabled = !!process.env.MONGODB_URI;

let mongoConnected = false;

async function connectMongo() {
  if (!isMongoEnabled) return false;
  if (mongoConnected) return true;

  try {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
      mongoConnected = true;
      console.log(">>> MongoDB Connected Successfully!");
    }
    return true;
  } catch (error) {
    console.error(">>> MongoDB Connection Failed. Falling back to JSON database.", error);
    return false;
  }
}

// -------------------------------------------------------------
// MONGOOSE SCHEMAS (Defined dynamically to prevent model compile errors on Next.js hot reload)
// -------------------------------------------------------------
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  college: { type: String, required: true },
  phone: { type: String, required: true },
  department: { type: String, default: "" },
  year: { type: String, default: "" },
  role: { type: String, default: "user" },
  gateCheckedIn: { type: Boolean, default: false },
  checkedInAt: { type: String, default: "" }
});

const RegistrationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  eventId: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  attended: { type: Boolean, default: false },
  attendedAt: { type: String, default: "" },
  certificateUrl: { type: String, default: "" }
});

const ResultSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  winner1st: { type: String, default: "" },
  winner2nd: { type: String, default: "" },
  winner3rd: { type: String, default: "" }
});

const EventSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, default: "" },
  rules: { type: [String], default: [] },
  prizePool: { type: String, default: "" },
  coordinators: [{ name: String, phone: String }],
  venue: { type: String, default: "" },
  time: { type: String, default: "" },
  color: { type: String, default: "" },
  gradient: { type: String, default: "" },
  maxParticipants: { type: Number, default: 0 }
});

const MongoUser = mongoose.models.User || mongoose.model("User", UserSchema);
const MongoRegistration = mongoose.models.Registration || mongoose.model("Registration", RegistrationSchema);
const MongoResult = mongoose.models.Result || mongoose.model("Result", ResultSchema);
const MongoEvent = mongoose.models.Event || mongoose.model("Event", EventSchema);

// -------------------------------------------------------------
// LOCAL JSON DB UTILS
// -------------------------------------------------------------
function readJsonDb() {
  try {
    if (!fs.existsSync(JSON_DB_PATH)) {
      // Create empty db structures if file does not exist
      const defaultDb = { users: [], registrations: [], results: [], events: [] };
      fs.writeFileSync(JSON_DB_PATH, JSON.stringify(defaultDb, null, 2), "utf8");
      return defaultDb;
    }
    const data = fs.readFileSync(JSON_DB_PATH, "utf8");
    const parsed = JSON.parse(data || '{"users":[],"registrations":[],"results":[],"events":[]}');
    if (!parsed.events) parsed.events = [];
    return parsed;
  } catch (err) {
    console.error("Error reading JSON database:", err);
    return { users: [], registrations: [], results: [], events: [] };
  }
}

function writeJsonDb(data) {
  try {
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Error writing JSON database:", err);
  }
}

// -------------------------------------------------------------
// CORE DATABASE ACTIONS
// -------------------------------------------------------------

// --- USER OPERATIONS ---
export async function getUsers() {
  const useMongo = await connectMongo();
  if (useMongo) {
    const rawUsers = await MongoUser.find({});
    return rawUsers.map(u => ({
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      password: u.password,
      college: u.college,
      phone: u.phone,
      department: u.department || "",
      year: u.year || "",
      role: u.role,
      gateCheckedIn: u.gateCheckedIn || false,
      checkedInAt: u.checkedInAt || ""
    }));
  } else {
    return readJsonDb().users;
  }
}

export async function getUserByEmail(email) {
  const useMongo = await connectMongo();
  if (useMongo) {
    let u = await MongoUser.findOne({ email });
    
    // Auto-seed default admin account into MongoDB if database is brand new
    if (!u && email.toLowerCase() === "admin@eclat.com") {
      try {
        const defaultAdmin = new MongoUser({
          name: "System Admin",
          email: "admin@eclat.com",
          password: "admin",
          college: "AAMEC",
          phone: "+91 99999 88888",
          department: "EEE",
          year: "4",
          role: "admin"
        });
        u = await defaultAdmin.save();
        console.log(">>> Auto-seeded default admin account in MongoDB Atlas.");
      } catch (err) {
        console.error("Failed to seed default admin in MongoDB:", err);
      }
    }

    if (!u) return null;
    return {
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      password: u.password,
      college: u.college,
      phone: u.phone,
      department: u.department || "",
      year: u.year || "",
      role: u.role,
      gateCheckedIn: u.gateCheckedIn || false,
      checkedInAt: u.checkedInAt || ""
    };
  } else {
    const db = readJsonDb();
    return db.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }
}

export async function saveUser(userData) {
  const useMongo = await connectMongo();
  if (useMongo) {
    // Check if user already exists
    const existing = await MongoUser.findOne({ email: userData.email });
    if (existing) {
      throw new Error("User with this email already registered.");
    }
    const newUser = new MongoUser(userData);
    const saved = await newUser.save();
    return { ...userData, id: saved._id.toString() };
  } else {
    const db = readJsonDb();
    const existing = db.users.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
    if (existing) {
      throw new Error("User with this email already registered.");
    }
    const newUser = {
      ...userData,
      id: userData.id || Math.random().toString(36).substring(2, 11)
    };
    db.users.push(newUser);
    writeJsonDb(db);
    return newUser;
  }
}

// --- REGISTRATION OPERATIONS ---
export async function getRegistrations() {
  const useMongo = await connectMongo();
  if (useMongo) {
    const list = await MongoRegistration.find({});
    return list.map(r => ({
      id: r._id.toString(),
      userId: r.userId,
      eventId: r.eventId,
      timestamp: r.timestamp.toISOString(),
      attended: r.attended || false,
      attendedAt: r.attendedAt || "",
      certificateUrl: r.certificateUrl || ""
    }));
  } else {
    return (readJsonDb().registrations || []).map(r => ({
      ...r,
      certificateUrl: r.certificateUrl || ""
    }));
  }
}

export async function saveRegistration(userId, eventId) {
  const useMongo = await connectMongo();
  if (useMongo) {
    // Check duplicate
    const existing = await MongoRegistration.findOne({ userId, eventId });
    if (existing) return existing;

    const newReg = new MongoRegistration({ userId, eventId });
    const saved = await newReg.save();
    return {
      id: saved._id.toString(),
      userId: saved.userId,
      eventId: saved.eventId,
      timestamp: saved.timestamp.toISOString()
    };
  } else {
    const db = readJsonDb();
    const existing = db.registrations.find(r => r.userId === userId && r.eventId === eventId);
    if (existing) return existing;

    const newReg = {
      id: Math.random().toString(36).substring(2, 11),
      userId,
      eventId,
      timestamp: new Date().toISOString(),
      certificateUrl: ""
    };
    db.registrations.push(newReg);
    writeJsonDb(db);
    return newReg;
  }
}

export async function updateCertificate(userId, eventId, certificateUrl) {
  const useMongo = await connectMongo();
  if (useMongo) {
    const updated = await MongoRegistration.findOneAndUpdate(
      { userId, eventId },
      { certificateUrl },
      { new: true }
    );
    if (!updated) throw new Error("Registration not found.");
    return {
      id: updated._id.toString(),
      userId: updated.userId,
      eventId: updated.eventId,
      timestamp: updated.timestamp.toISOString(),
      attended: updated.attended || false,
      attendedAt: updated.attendedAt || "",
      certificateUrl: updated.certificateUrl
    };
  } else {
    const db = readJsonDb();
    const reg = db.registrations.find(r => r.userId === userId && r.eventId === eventId);
    if (!reg) throw new Error("Registration not found.");
    reg.certificateUrl = certificateUrl;
    writeJsonDb(db);
    return reg;
  }
}

export async function deleteRegistration(userId, eventId) {
  const useMongo = await connectMongo();
  if (useMongo) {
    await MongoRegistration.deleteOne({ userId, eventId });
    return true;
  } else {
    const db = readJsonDb();
    db.registrations = db.registrations.filter(r => !(r.userId === userId && r.eventId === eventId));
    writeJsonDb(db);
    return true;
  }
}

// --- RESULTS/WINNERS OPERATIONS ---
export async function getResults() {
  const useMongo = await connectMongo();
  if (useMongo) {
    const list = await MongoResult.find({});
    return list.map(r => ({
      eventId: r.eventId,
      winner1st: r.winner1st,
      winner2nd: r.winner2nd,
      winner3rd: r.winner3rd
    }));
  } else {
    return readJsonDb().results;
  }
}

export async function saveResult(eventId, { winner1st, winner2nd, winner3rd }) {
  const useMongo = await connectMongo();
  if (useMongo) {
    const updated = await MongoResult.findOneAndUpdate(
      { eventId },
      { winner1st, winner2nd, winner3rd },
      { upsert: true, new: true }
    );
    return {
      eventId: updated.eventId,
      winner1st: updated.winner1st,
      winner2nd: updated.winner2nd,
      winner3rd: updated.winner3rd
    };
  } else {
    const db = readJsonDb();
    const index = db.results.findIndex(r => r.eventId === eventId);
    const newResult = { eventId, winner1st, winner2nd, winner3rd };
    if (index !== -1) {
      db.results[index] = newResult;
    } else {
      db.results.push(newResult);
    }
    writeJsonDb(db);
    return newResult;
  }
}

// --- EVENT DYNAMIC MANAGEMENT OPERATIONS ---
export async function getDbEvents() {
  const useMongo = await connectMongo();
  if (useMongo) {
    const list = await MongoEvent.find({});
    return list.map(e => ({
      id: e.id,
      title: e.title,
      category: e.category,
      description: e.description,
      rules: e.rules,
      prizePool: e.prizePool,
      coordinators: e.coordinators.map(c => ({ name: c.name, phone: c.phone })),
      venue: e.venue,
      time: e.time,
      color: e.color,
      gradient: e.gradient,
      maxParticipants: e.maxParticipants || 0
    }));
  } else {
    return (readJsonDb().events || []).map(e => ({
      ...e,
      maxParticipants: e.maxParticipants || 0
    }));
  }
}

export async function saveDbEvent(eventData) {
  const useMongo = await connectMongo();
  if (useMongo) {
    const updated = await MongoEvent.findOneAndUpdate(
      { id: eventData.id },
      eventData,
      { upsert: true, new: true }
    );
    return {
      id: updated.id,
      title: updated.title,
      category: updated.category,
      description: updated.description,
      rules: updated.rules,
      prizePool: updated.prizePool,
      coordinators: updated.coordinators.map(c => ({ name: c.name, phone: c.phone })),
      venue: updated.venue,
      time: updated.time,
      color: updated.color,
      gradient: updated.gradient,
      maxParticipants: updated.maxParticipants || 0
    };
  } else {
    const db = readJsonDb();
    if (!db.events) db.events = [];
    
    // Ensure maxParticipants is stored as a number
    const normalizedEventData = {
      ...eventData,
      maxParticipants: parseInt(eventData.maxParticipants || "0", 10)
    };

    const index = db.events.findIndex(e => e.id === normalizedEventData.id);
    if (index !== -1) {
      db.events[index] = normalizedEventData;
    } else {
      db.events.push(normalizedEventData);
    }
    writeJsonDb(db);
    return normalizedEventData;
  }
}

export async function checkInUser(userId) {
  const useMongo = await connectMongo();
  const timestamp = new Date().toISOString();
  if (useMongo) {
    const updated = await MongoUser.findByIdAndUpdate(
      userId,
      { gateCheckedIn: true, checkedInAt: timestamp },
      { new: true }
    );
    return updated ? { id: updated._id.toString(), gateCheckedIn: true, checkedInAt: timestamp } : null;
  } else {
    const db = readJsonDb();
    const userIndex = db.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      db.users[userIndex].gateCheckedIn = true;
      db.users[userIndex].checkedInAt = timestamp;
      writeJsonDb(db);
      return db.users[userIndex];
    }
    return null;
  }
}

export async function markEventAttendance(userId, eventId) {
  const useMongo = await connectMongo();
  const timestamp = new Date().toISOString();
  if (useMongo) {
    const updated = await MongoRegistration.findOneAndUpdate(
      { userId, eventId },
      { attended: true, attendedAt: timestamp },
      { new: true }
    );
    return updated ? {
      id: updated._id.toString(),
      userId: updated.userId,
      eventId: updated.eventId,
      attended: true,
      attendedAt: timestamp
    } : null;
  } else {
    const db = readJsonDb();
    const regIndex = db.registrations.findIndex(r => r.userId === userId && r.eventId === eventId);
    if (regIndex !== -1) {
      db.registrations[regIndex].attended = true;
      db.registrations[regIndex].attendedAt = timestamp;
      writeJsonDb(db);
      return db.registrations[regIndex];
    }
    return null;
  }
}

