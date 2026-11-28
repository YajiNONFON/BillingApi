import { InvoiceStatus } from "../../../../../generated/prisma/enums";
import { statusLabel } from "../../../../shared/utils/status-labels";
import { BadRequestException } from "../../../../shared/errors/http-errors";

const ALLOWED_TRANSITIONS: Record<InvoiceStatus, InvoiceStatus[]> = {
  DRAFT: [InvoiceStatus.SENT, InvoiceStatus.CANCELLED],
  SENT: [
    InvoiceStatus.PARTIALLY_PAID,
    InvoiceStatus.PAID,
    InvoiceStatus.OVERDUE,
    InvoiceStatus.CANCELLED,
  ],
  PARTIALLY_PAID: [
    InvoiceStatus.PAID,
    InvoiceStatus.OVERDUE,
    InvoiceStatus.CANCELLED,
  ],
  PAID: [],
  OVERDUE: [InvoiceStatus.PAID, InvoiceStatus.CANCELLED],
  CANCELLED: [],
};

export const invoiceStateMachine = {
  assertTransitionAllowed(current: InvoiceStatus, next: InvoiceStatus): void {
    const allowed = ALLOWED_TRANSITIONS[current];

    if (allowed.length === 0) {
      throw new BadRequestException(
        `La facture est « ${statusLabel(current)} » : elle ne peut plus être modifiée.`,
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
 * FLOW OVERVIEW — invoice-state-machine.ts
 *
 * Controls which status transitions are legal for an invoice.
 * Think of it as a map of "if you're here, you can only go there."
 *
 * Allowed transitions:
 * - DRAFT      → SENT, CANCELLED
 * - SENT       → PARTIALLY_PAID, PAID, OVERDUE, CANCELLED
 * - PARTIALLY_PAID → PAID, OVERDUE, CANCELLED
 * - PAID       → (nothing, it's final)
 * - OVERDUE    → PAID, CANCELLED
 * - CANCELLED  → (nothing, it's final)
 *
 * assertTransitionAllowed() is called before any status update.
 * If the transition isn't in the allowed list, it throws immediately.
 * PAID and CANCELLED have empty arrays — those are terminal states, no way out.
 */
