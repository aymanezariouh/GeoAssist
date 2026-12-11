import User from "../models/User.schema.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof password !== "string" ||
      !password.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        error: "email and password are mandatory",
      });
    }
    const existinguser = await User.findOne({ email: email.trim().toLowerCase() });
    if (!existinguser) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const isPasswordValid = await bcrypt.compare(
      password,
      existinguser.passwordHash,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }
    const token = jwt.sign(
      {
        userId: existinguser.id,
        role: existinguser.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      },
    );

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: existinguser._id,
        name: existinguser.name,
        email: existinguser.email,
        role: existinguser.role,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

export const getCurrentUser = async (req, res) => {
  const user = await User.findById(req.user.userId).select("name email role techDetails");
  if (!user) return res.status(401).json({ error: "Session is no longer valid" });
  return res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role, techDetails: user.techDetails } });
};

// export const register = async (req, res) => {
//   try {
//     const { name, email, password, role } = req.body || {};
//     if (
//       typeof name !== "string" ||
//       !name.trim() ||
//       typeof email !== "string" ||
//       !email.trim() ||
//       typeof password !== "string" ||
//       !password.trim()
//     ) {
//       return res.status(400).json({
//         error: "All required fields must be provided",
//       });
//     }
//     if (role != undefined && role != "client" && role != "technician") {
//       return res.status(400).json({
//         error: "Invalid role",
//       });
//     }
//     const existingUser = await User.findOne({
//       email: email,
//     });
//     if (existingUser) {
//       return res.status(409).json({
//         error: "Email already in use",
//       });
//     }
//     const passwordHash = await bcrypt.hash(password, 10);

//     const user = await User.create({
//       name,
//       email,
//       passwordHash,
//       role,
//     });
//     return res.status(201).json({
//       message: "success! user created succesfully",
//       user: {
//         id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//       },
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// };
