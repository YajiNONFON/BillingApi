import { Request, Response, NextFunction } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "../errors/app-error";
import { env } from "../config/env";
import { logger } from "../../infrastructure/logger/logger";

/**
 * Format unique des erreurs de l'API :
 *   { message: string, errors?: Record<string, string[]> }
 * Le front lit toujours `message` (affichable tel quel, en français).
 */
export const errorMiddleware = (
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  // Erreur métier connue
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  // Données invalides (validation Zod hors middleware)
  if (error instanceof ZodError) {
    res.status(400).json({ message: "Les données envoyées sont invalides." });
    return;
  }

  // Erreurs d'upload (taille, champ inattendu…)
  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Le fichier est trop volumineux (2 Mo maximum)."
        : "Fichier invalide.";
    res.status(400).json({ message });
    return;
  }

  // JSON mal formé envoyé par un client
  const status = (error as { status?: number }).status;
  if (error instanceof SyntaxError && status === 400) {
    res.status(400).json({ message: "Requête invalide (JSON mal formé)." });
    return;
  }

  // Erreur inattendue : on journalise sans jamais loguer le body (mots de passe).
  logger.error(`${req.method} ${req.path}`, error);

  res.status(500).json({
    message: env.isProduction
      ? "Une erreur interne est survenue. Réessayez dans un instant."
      : error.message,
  });
};
