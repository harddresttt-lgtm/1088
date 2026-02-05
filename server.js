import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect("mongodb+srv://harddresttt_db_user:f5zn4nl9baAUVhUV@cluster0.ocd4wmv.mongodb.net/");
console.log("✅ MongoDB connected");

const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true }
});
const User = mongoose.model("User", UserSchema);

app.post("/register", async (req, res) => {
  const { email, password, confirmPassword } = req.body;

  if (!email || !password || !confirmPassword)
    return res.status(400).json({ message: "Barcha maydonlar kerak" });

  if (password !== confirmPassword)
    return res.status(400).json({ message: "Parollar bir xil emas" });

  if (password.length < 6)
    return res.status(400).json({ message: "Parol kamida 6 ta belgi" });

  const exists = await User.findOne({ email });
  if (exists)
    return res.status(400).json({ message: "Email band" });

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ email, passwordHash });

  res.json({ user: { id: user._id, email: user.email } });
});


app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user)
    return res.status(401).json({ message: "Email yoki parol xato" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok)
    return res.status(401).json({ message: "Email yoki parol xato" });

  res.json({ user: { id: user._id, email: user.email } });
});


app.listen(7000, () =>
  console.log("🚀 Server: http://localhost:7000")
);
