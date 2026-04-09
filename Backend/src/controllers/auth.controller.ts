import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../config/env';
import { UserModel, type UserDocument } from '../models/user.model';

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? ('none' as const) : ('lax' as const),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function signToken(userId: string, email: string): string {
  return jwt.sign({ userId, email }, env.jwtSecret, { expiresIn: '7d' });
}

function toUserResponse(user: UserDocument) {
  return {
    id: String(user._id),
    email: user.email,
  };
}

export async function register(req: Request, res: Response): Promise<void> {
  const parsed = authSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: 'Email and password are required' });
    return;
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const existingUser = await UserModel.findOne({ email: normalizedEmail });

  if (existingUser) {
    res.status(409).json({ message: 'An account with that email already exists' });
    return;
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  const user = await UserModel.create({ email: normalizedEmail, password: passwordHash });
  const token = signToken(String(user._id), user.email);

  res.cookie('token', token, cookieOptions());
  res.status(201).json({ user: toUserResponse(user) });
}

export async function login(req: Request, res: Response): Promise<void> {
  const parsed = authSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ message: 'Email and password are required' });
    return;
  }

  const user = await UserModel.findOne({ email: parsed.data.email.toLowerCase() });

  if (!user) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const isPasswordValid = await bcrypt.compare(parsed.data.password, user.password);

  if (!isPasswordValid) {
    res.status(401).json({ message: 'Invalid email or password' });
    return;
  }

  const token = signToken(String(user._id), user.email);
  res.cookie('token', token, cookieOptions());
  res.status(200).json({ user: toUserResponse(user) });
}

export async function me(req: Request, res: Response): Promise<void> {
  const userId = req.authUser?.userId;

  if (!userId) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  const user = await UserModel.findById(userId);

  if (!user) {
    res.status(404).json({ message: 'User not found' });
    return;
  }

  res.status(200).json({ user: toUserResponse(user) });
}

export async function logout(req: Request, res: Response): Promise<void> {
  res.clearCookie('token', cookieOptions());
  res.status(200).json({ message: 'Logged out successfully' });
}
