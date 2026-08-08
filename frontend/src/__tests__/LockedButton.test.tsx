import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LockedButton from "@/components/ui/LockedButton";

describe("LockedButton", () => {
  it("calls onUpgradeClick when clicked", async () => {
    const onUpgradeClick = jest.fn();
    render(<LockedButton onUpgradeClick={onUpgradeClick}>Nuevo proyecto</LockedButton>);

    await userEvent.click(screen.getByRole("button", { name: /nuevo proyecto/i }));

    expect(onUpgradeClick).toHaveBeenCalledTimes(1);
  });

  it("shows the Pro badge", () => {
    render(<LockedButton onUpgradeClick={jest.fn()}>Nueva tarea</LockedButton>);
    expect(screen.getByText("Pro")).toBeInTheDocument();
  });
});
