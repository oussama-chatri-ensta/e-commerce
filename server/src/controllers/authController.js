import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  })
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role || 'user',
  }
}

export async function register(req, res) {
  const { name, email, password } = req.body || {}

  if (
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res
      .status(400)
      .json({ message: 'Name, email and password are required' })
  }

  const normalizedEmail = email.trim().toLowerCase()

  if (!emailPattern.test(normalizedEmail)) {
    return res.status(400).json({ message: 'Invalid email address' })
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ message: 'Password must be at least 6 characters' })
  }

  const existing = await User.findOne({ email: normalizedEmail })

  if (existing) {
    return res.status(409).json({ message: 'Email already registered' })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'user',
  })

  res.status(201).json({
    token: signToken(user),
    user: publicUser(user),
  })
}

export async function login(req, res) {
  const { email, password } = req.body || {}

  if (
    !email ||
    !password ||
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    return res.status(400).json({ message: 'Email and password are required' })
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase(),
  }).select('+passwordHash')

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash)

  if (!validPassword) {
    return res.status(401).json({ message: 'Invalid email or password' })
  }

  res.json({
    token: signToken(user),
    user: publicUser(user),
  })
}

export async function me(req, res) {
  if (!req.user.local) {
    return res.json({
      id: req.user.id,
      name: req.user.name || null,
      email: req.user.email || null,
      role: 'user',
      provider: req.user.issuer || 'oauth',
    })
  }

  const user = await User.findById(req.user.id)

  if (!user) {
    return res.status(404).json({ message: 'User not found' })
  }

  res.json(publicUser(user))
}
