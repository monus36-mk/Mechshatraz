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
  role: { type: String, default: "user" }
});

const RegistrationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  eventId: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const ResultSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  winner1st: { type: String, default: "" },
  winner2nd: { type: String, default: "" },
  winner3rd: { type: String, default: "" }
});

const MongoUser = mongoose.models.User || mongoose.model("User", UserSchema);
const MongoRegistration = mongoose.models.Registration || mongoose.model("Registration", RegistrationSchema);
const MongoResult = mongoose.models.Result || mongoose.model("Result", ResultSchema);

// -------------------------------------------------------------
// LOCAL JSON DB UTILS
// -------------------------------------------------------------
function readJsonDb() {
  try {
    if (!fs.existsSync(JSON_DB_PATH)) {
      // Create empty db structures if file does not exist
      const defaultDb = { users: [], registrations: [], results: [] };
      fs.writeFileSync(JSON_DB_PATH, JSON.stringify(defaultDb, null, 2), "utf8");
      return defaultDb;
    }
    const data = fs.readFileSync(JSON_DB_PATH, "utf8");
    return JSON.parse(data || '{"users":[],"registrations":[],"results":[]}');
  } catch (err) {
    console.error("Error reading JSON database:", err);
    return { users: [], registrations: [], results: [] };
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
      role: u.role
    }));
  } else {
    return readJsonDb().users;
  }
}

export async function getUserByEmail(email) {
  const useMongo = await connectMongo();
  if (useMongo) {
    const u = await MongoUser.findOne({ email });
    if (!u) return null;
    return {
      id: u._id.toString(),
      name: u.name,
      email: u.email,
      password: u.password,
      college: u.college,
      phone: u.phone,
      role: u.role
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
      timestamp: r.timestamp.toISOString()
    }));
  } else {
    return readJsonDb().registrations;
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
      timestamp: new Date().toISOString()
    };
    db.registrations.push(newReg);
    writeJsonDb(db);
    return newReg;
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
