import { quoteStateMachine } from "../quotes/domain/quote-state-machine";
import { contractStateMachine } from "../contracts/domain/contract-state-machine";
import { BadRequestException } from "../../../shared/errors/http-errors";

describe("quoteStateMachine", () => {
  it("autorise le parcours normal d'un devis", () => {
    expect(() => quoteStateMachine.assertTransitionAllowed("DRAFT", "SENT")).not.toThrow();
    expect(() => quoteStateMachine.assertTransitionAllowed("SENT", "ACCEPTED")).not.toThrow();
  });

  it("interdit de rouvrir un devis accepté", () => {
    expect(() => quoteStateMachine.assertTransitionAllowed("ACCEPTED", "DRAFT")).toThrow(
      BadRequestException,
    );
  });
});

describe("contractStateMachine", () => {
  it("autorise DRAFT → SENT → SIGNED", () => {
    expect(() => contractStateMachine.assertTransitionAllowed("DRAFT", "SENT")).not.toThrow();
    expect(() => contractStateMachine.assertTransitionAllowed("SENT", "SIGNED")).not.toThrow();
  });

  it("interdit de modifier un contrat signé", () => {
    expect(() => contractStateMachine.assertTransitionAllowed("SIGNED", "SENT")).toThrow(
      BadRequestException,
    );
  });
});
