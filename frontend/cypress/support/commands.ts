/// <reference types="cypress" />

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      /** Llena el formulario de registro y espera a aterrizar en el dashboard. */
      registerViaUI(fullName: string, email: string, password: string): Chainable<void>;
      /** Llena el formulario de login y espera a aterrizar en el dashboard. */
      loginViaUI(email: string, password: string): Chainable<void>;
      /** Completa el checkout simulado con la tarjeta de éxito (4242...). */
      subscribeViaUI(plan: "monthly" | "annual"): Chainable<void>;
    }
  }
}

Cypress.Commands.add("registerViaUI", (fullName: string, email: string, password: string) => {
  cy.visit("/register");
  cy.get('[data-testid="full-name-input"]').type(fullName);
  cy.get('[data-testid="email-input"]').type(email);
  cy.get('[data-testid="password-input"]').type(password);
  cy.get('[data-testid="register-submit"]').click();
  cy.location("pathname", { timeout: 10000 }).should("eq", "/");
});

Cypress.Commands.add("loginViaUI", (email: string, password: string) => {
  cy.visit("/login");
  cy.get('[data-testid="email-input"]').type(email);
  cy.get('[data-testid="password-input"]').type(password);
  cy.get('[data-testid="login-submit"]').click();
  cy.location("pathname", { timeout: 10000 }).should("eq", "/");
});

Cypress.Commands.add("subscribeViaUI", (plan: "monthly" | "annual") => {
  cy.visit("/subscription");
  cy.get(`[data-testid="select-plan-${plan}"]`).click();
  cy.get('[data-testid="card-number-input"]').type("4242 4242 4242 4242");
  cy.get('[data-testid="card-expiry-input"]').type("12/30");
  cy.get('[data-testid="card-cvc-input"]').type("123");
  cy.get('[data-testid="pay-now-button"]').click();
  cy.get('[data-testid="payment-success"]', { timeout: 10000 }).should("be.visible");
  // El modal se cierra solo ~1.2s después de mostrar el éxito; esperamos a que
  // desaparezca para que el siguiente comando no choque con la animación.
  cy.get('[data-testid="payment-success"]', { timeout: 5000 }).should("not.exist");
});

export {};
