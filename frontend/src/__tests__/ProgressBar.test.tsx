import { render, screen } from "@testing-library/react";
import ProgressBar from "@/components/ui/ProgressBar";

describe("ProgressBar", () => {
  it("clamps values above 100 to 100%", () => {
    render(<ProgressBar value={150} />);
    const fill = screen.getByTestId("progress-bar-fill");
    expect(fill.style.getPropertyValue("--progress-value")).toBe("100%");
  });

  it("clamps negative values to 0%", () => {
    render(<ProgressBar value={-20} />);
    const fill = screen.getByTestId("progress-bar-fill");
    expect(fill.style.getPropertyValue("--progress-value")).toBe("0%");
  });

  it("passes through valid values unchanged", () => {
    render(<ProgressBar value={42} />);
    const fill = screen.getByTestId("progress-bar-fill");
    expect(fill.style.getPropertyValue("--progress-value")).toBe("42%");
  });
});
