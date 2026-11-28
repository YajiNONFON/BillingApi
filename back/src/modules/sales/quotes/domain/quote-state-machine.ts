import { QuoteStatus } from "../../../../../generated/prisma/client";
import { statusLabel } from "../../../../shared/utils/status-labels";
import { BadRequestException } from "../../../../shared/errors/http-errors";

const ALLOWED_TRANSITIONS: Record<QuoteStatus, QuoteStatus[]> = {
  DRAFT: [QuoteStatus.SENT, QuoteStatus.CANCELLED],
  SENT: [
    QuoteStatus.ACCEPTED,
    QuoteStatus.REJECTED,
    QuoteStatus.EXPIRED,
    QuoteStatus.CANCELLED,
  ],
  ACCEPTED: [QuoteStatus.CANCELLED],
  REJECTED: [],
  EXPIRED: [],
  CANCELLED: [],
};

export const quoteStateMachine = {
  assertTransitionAllowed(current: QuoteStatus, next: QuoteStatus): void {
    const allowed = ALLOWED_TRANSITIONS[current];

    if (allowed.length === 0) {
      throw new BadRequestException(
        `Le devis est « ${statusLabel(current)} » : il ne peut plus être modifié.`,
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
 * FLOW OVERVIEW — quote-state-machine.ts
 *
 * Same pattern as invoice-state-machine — controls which status transitions are legal.
 *
 * Allowed transitions:
 * - DRAFT      → SENT, CANCELLED
 * - SENT       → ACCEPTED, REJECTED, EXPIRED, CANCELLED
 * - ACCEPTED   → CANCELLED (can still be cancelled even after acceptance)
 * - REJECTED   → (nothing, final)
 * - EXPIRED    → (nothing, final)
 * - CANCELLED  → (nothing, final)
 *
 * REJECTED, EXPIRED, and CANCELLED are all terminal states — no way out.
 * Unlike invoices, a quote can go from SENT directly to EXPIRED
 * (typically handled by the overdue cron job checking validUntil).
 */
