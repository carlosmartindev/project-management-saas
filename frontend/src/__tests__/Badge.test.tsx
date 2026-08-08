import { render, screen } from "@testing-library/react";
import Badge from "@/components/ui/Badge";

describe("Badge", () => {
  it("renders the provided text", () => {
    render(<Badge variant="success">Activa</Badge>);
    expect(screen.getByText("Activa")).toBeInTheDocument();
  });

  it("applies the success variant styles", () => {
    render(<Badge variant="success">Activa</Badge>);
    expect(screen.getByText("Activa")).toHaveClass("bg-success-100");
  });

  it("defaults to the neutral variant", () => {
    render(<Badge>Sin plan</Badge>);
    expect(screen.getByText("Sin plan")).toHaveClass("bg-slate-100");
  });
});
