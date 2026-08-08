import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import LoginPage from "@/pages/LoginPage";
import * as AuthContext from "@/context/AuthContext";

jest.mock("@/context/AuthContext", () => ({
  useAuth: jest.fn(),
}));

describe("LoginPage", () => {
  it("shows an error message when the credentials are rejected", async () => {
    const login = jest.fn().mockRejectedValue(new Error("invalid credentials"));
    (AuthContext.useAuth as jest.Mock).mockReturnValue({ login });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await userEvent.type(screen.getByPlaceholderText("tu@correo.com"), "demo@example.com");
    await userEvent.type(screen.getByPlaceholderText("••••••••"), "wrongpassword");
    await userEvent.click(screen.getByRole("button", { name: /ingresar/i }));

    expect(await screen.findByText(/correo o contraseña incorrectos/i)).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith("demo@example.com", "wrongpassword");
  });

  it("calls login with the entered credentials on submit", async () => {
    const login = jest.fn().mockResolvedValue(undefined);
    (AuthContext.useAuth as jest.Mock).mockReturnValue({ login });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    await userEvent.type(screen.getByPlaceholderText("tu@correo.com"), "ana@example.com");
    await userEvent.type(screen.getByPlaceholderText("••••••••"), "supersecret123");
    await userEvent.click(screen.getByRole("button", { name: /ingresar/i }));

    expect(login).toHaveBeenCalledWith("ana@example.com", "supersecret123");
  });
});
