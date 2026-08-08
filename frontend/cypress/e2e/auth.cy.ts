describe("Autenticación", () => {
  const runId = Date.now();

  it("permite registrar una cuenta nueva y aterriza en el dashboard", () => {
    const email = `cypress.auth.${runId}@example.com`;
    cy.registerViaUI("Usuario Cypress", email, "supersecret123");

    cy.contains("Tus proyectos").should("be.visible");
    cy.contains(/estás en el plan gratuito/i).should("be.visible");
  });

  it("muestra un error si el correo ya está registrado", () => {
    const email = `cypress.dup.${runId}@example.com`;
    cy.registerViaUI("Primero", email, "supersecret123");

    cy.visit("/register");
    cy.get('[data-testid="full-name-input"]').type("Segundo");
    cy.get('[data-testid="email-input"]').type(email);
    cy.get('[data-testid="password-input"]').type("otraclave123");
    cy.get('[data-testid="register-submit"]').click();

    cy.contains(/no se pudo crear la cuenta/i).should("be.visible");
    // No debió navegar fuera de /register
    cy.location("pathname").should("eq", "/register");
  });

  it("muestra un error con credenciales incorrectas", () => {
    cy.visit("/login");
    cy.get('[data-testid="email-input"]').type("no-existe@example.com");
    cy.get('[data-testid="password-input"]').type("cualquierclave");
    cy.get('[data-testid="login-submit"]').click();

    cy.contains(/correo o contraseña incorrectos/i).should("be.visible");
    cy.location("pathname").should("eq", "/login");
  });

  it("permite cerrar sesión y regresa a login", () => {
    const email = `cypress.logout.${runId}@example.com`;
    cy.registerViaUI("Usuario Logout", email, "supersecret123");

    cy.get('button[aria-label="Cerrar sesión"]').click();
    cy.location("pathname").should("eq", "/login");
  });

  it("redirige a login si se intenta entrar al dashboard sin sesión", () => {
    cy.visit("/");
    cy.location("pathname").should("eq", "/login");
  });
});
