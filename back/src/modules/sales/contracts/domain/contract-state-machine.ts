import { ContractStatus } from "../../../../../generated/prisma/enums";
import { statusLabel } from "../../../../shared/utils/status-labels";
import { BadRequestException } from "../../../../shared/errors/http-errors";

const ALLOWED_TRANSITIONS: Record<ContractStatus, ContractStatus[]> = {
  DRAFT: [ContractStatus.SENT, ContractStatus.CANCELLED],
  SENT: [ContractStatus.SIGNED, ContractStatus.CANCELLED],

  SIGNED: [],
  CANCELLED: [],
};

export const contractStateMachine = {
  assertTransitionAllowed(current: ContractStatus, next: ContractStatus): void {
    const allowed = ALLOWED_TRANSITIONS[current];

    if (allowed.length === 0) {
      throw new BadRequestException(
        `Le contrat est « ${statusLabel(current)} » : il ne peut plus être modifié.`,
      );
    }

    if (!allowed.includes(next)) {
      throw new BadRequestException(
        `Passage impossible de « ${statusLabel(current)} » à « ${statusLabel(next)} ».`,
      );
    }
  },
};

/*
 * FLOW OVERVIEW — contract-state-machine.ts
 *
 * Simplest state machine in the whole project — contracts have a very linear flow.
 *
 * Allowed transitions:
 * - DRAFT    → SENT, CANCELLED
 * - SENT     → SIGNED, CANCELLED
 * - SIGNED   → (nothing, final)
 * - CANCELLED → (nothing, final)
 *
 * Once a contract is SIGNED, it's locked forever — no going back.
 * This matters because invoices check that a contract is SIGNED before
 * they can be created against it.
 */
