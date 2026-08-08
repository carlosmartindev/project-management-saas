import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProjectCard from "@/components/projects/ProjectCard";
import type { Project } from "@/types";

const project: Project = {
  id: 1,
  name: "Website Redesign",
  description: "Rediseño completo del sitio",
  owner_id: 1,
  created_at: new Date().toISOString(),
  progress: 42,
};

describe("ProjectCard", () => {
  it("shows the project name and progress percentage", () => {
    render(
      <MemoryRouter>
        <ProjectCard project={project} />
      </MemoryRouter>
    );
    expect(screen.getByText("Website Redesign")).toBeInTheDocument();
    expect(screen.getByText("42%")).toBeInTheDocument();
  });

  it("shows a fallback when there is no description", () => {
    render(
      <MemoryRouter>
        <ProjectCard project={{ ...project, description: null }} />
      </MemoryRouter>
    );
    expect(screen.getByText("Sin descripción")).toBeInTheDocument();
  });

  it("links to the project detail page", () => {
    render(
      <MemoryRouter>
        <ProjectCard project={project} />
      </MemoryRouter>
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "/projects/1");
  });
});
