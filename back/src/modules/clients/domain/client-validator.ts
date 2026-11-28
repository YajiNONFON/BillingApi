// src/modules/clients/domain/client-validator.ts

import { clientRepository } from "../client.repository";
import { ConflictException } from "../../../shared/errors/http-errors";

export const clientValidator = {
  async assertEmailNotTaken(
    email: string,
    userId: string,
    excludeId?: string,
  ): Promise<void> {
    const existing = await clientRepository.findClientByEmail(email, userId);

    if (existing && existing.id !== excludeId) {
      throw new ConflictException("Un client avec cet email existe déjà.");
    }
  },
};
