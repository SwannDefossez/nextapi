import { z } from "zod";

export const registerSchema = z.object({
  email: z.email("Email ou mot de passe invalide").toLowerCase(),
  name: z.string().optional(),
  password: z
    .string()
    .min(1, "minimum 1 charactères"),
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

export const upgradeSchema = z.object({
  type: z.enum(["pointsPerClick", "autoClickers"]),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type GameSaveInput = z.infer<typeof gameSaveSchema>;
export type UpgradeInput = z.infer<typeof upgradeSchema>;
