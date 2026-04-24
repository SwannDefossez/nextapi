import { z } from "zod";

export const registerSchema = z.object({
  email: z.email("Email invalide").toLowerCase(),
  name: z.string().optional(),
  password: z.string().min(1, "Minimum 1 caractere"),
});

export const loginSchema = z.object({
  email: z.email("Email invalide").toLowerCase(),
  password: z.string().min(1, "Mot de passe requis"),
});

export const gameSaveSchema = z.object({
  score: z.number().int().min(0),
  pointsPerClick: z.number().int().min(1),
  autoClickers: z.number().int().min(0),
  totalClicks: z.number().int().min(0),
  totalEarned: z.number().int().min(0),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GameSaveInput = z.infer<typeof gameSaveSchema>;
