describe("Flujo freemium completo: paywall -> pago -> proyecto -> tarea -> expiración", () => {
  const runId = Date.now();
  const email = `cypress.flow.${runId}@example.com`;
  const password = "supersecret123";

  before(() => {
    // Crea la cuenta una sola vez para todo el spec (persiste en la BD).
    cy.registerViaUI("Usuario Flujo E2E", email, password);
  });

  beforeEach(() => {
    // Cypress limpia cookies/localStorage antes de cada test (test isolation),
    // así que nos re-autenticamos al inicio de cada uno.
    cy.loginViaUI(email, password);
  });

  it("bloquea la creación de proyectos para un usuario sin suscripción", () => {
    cy.get('[data-testid="subscription-banner"]').should("be.visible");
    cy.contains(/estás en el plan gratuito/i).should("be.visible");
    cy.get('[data-testid="create-project-button"]').should(
      "have.attr",
      "data-locked",
      "true"
    );
  });

  it("rechaza el pago con una tarjeta que no sea la de éxito simulada", () => {
    cy.visit("/subscription");
    cy.get('[data-testid="select-plan-monthly"]').click();
    cy.get('[data-testid="card-number-input"]').type("4000 0000 0000 0002");
    cy.get('[data-testid="card-expiry-input"]').type("12/30");
    cy.get('[data-testid="card-cvc-input"]').type("999");
    cy.get('[data-testid="pay-now-button"]').click();

    cy.contains(/pago rechazado/i).should("be.visible");
    // El paywall debe seguir activo, el pago no se aprobó
    cy.visit("/");
    cy.get('[data-testid="subscription-banner"]').should("be.visible");
  });

  it("desbloquea la creación de proyectos tras un pago simulado exitoso", () => {
    cy.subscribeViaUI("monthly");

    cy.visit("/");
    cy.get('[data-testid="subscription-banner"]').should("not.exist");
    cy.get('[data-testid="create-project-button"]').should(
      "not.have.attr",
      "data-locked"
    );
  });

  it("crea un proyecto y una tarea, y refleja el progreso al completarla", () => {
    cy.visit("/");
    cy.get('[data-testid="create-project-button"]')
      .should("not.have.attr", "data-locked")
      .click();
    cy.get('[data-testid="project-name-input"]').type("Proyecto E2E");
    cy.get('[data-testid="project-description-input"]').type("Creado por Cypress");
    cy.get('[data-testid="create-project-submit"]').click();

    cy.contains('[data-testid="project-card"]', "Proyecto E2E").click();
    cy.location("pathname").should("match", /\/projects\/\d+/);

    cy.get('[data-testid="create-task-button"]')
      .should("not.have.attr", "data-locked")
      .click();
    cy.get('[data-testid="task-title-input"]').type("Tarea de prueba");
    cy.get('[data-testid="create-task-submit"]').click();

    cy.get('[data-testid="task-item"]').should("contain.text", "Tarea de prueba");

    // Cambiamos el estado a "Completada" y verificamos que el progreso suba a 100%
    cy.get('[data-testid="task-status-select"]').select("done");
    cy.contains("Progreso general")
      .parent()
      .should("contain.text", "100%");
  });

  it("vuelve a bloquear la creación de proyectos tras expirar la suscripción (demo)", () => {
    cy.visit("/subscription");
    cy.get('[data-testid="mock-expire-button"]').click();
    cy.contains("Vencida").should("be.visible");

    cy.visit("/");
    cy.get('[data-testid="subscription-banner"]').should("be.visible");
    cy.contains(/tu suscripción venció/i).should("be.visible");
    cy.get('[data-testid="create-project-button"]').should(
      "have.attr",
      "data-locked",
      "true"
    );

    // El proyecto creado antes de expirar sigue siendo visible (modo lectura)
    cy.get('[data-testid="project-card"]').should("contain.text", "Proyecto E2E");
  });
});
