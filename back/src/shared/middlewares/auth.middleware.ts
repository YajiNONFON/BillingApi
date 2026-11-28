import { Request, Response, NextFunction } from "express";
import { tokenGenerator } from "../../modules/auth/domain/token-generator";
import { UnauthorizedException } from "../errors/http-errors";

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    // 1. Récupérer le token dans le header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedException("Authentification requise.");
    }

    // 2. Extraire le token
    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new UnauthorizedException("Authentification requise.");
    }

    // 3. Vérifier et décoder le token
    const payload = tokenGenerator.verifyAccessToken(token);

    // 4. Attacher le payload à la requête
    req.user = payload;

    next();
  } catch (error) {
    // On conserve le message précis (absent vs expiré) plutôt que de tout masquer.
    next(
      error instanceof UnauthorizedException
        ? error
        : new UnauthorizedException("Session expirée. Veuillez vous reconnecter."),
    );
  }
};
