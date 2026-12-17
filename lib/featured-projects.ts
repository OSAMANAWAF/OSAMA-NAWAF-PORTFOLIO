import type { Content } from "./types";

export function sliderProjects({ projects, profile }: Pick<Content, "projects" | "profile">) {
  const eligible = projects.filter((project) =>
    project.published && !project.plansOnly && project.images.some((image) => image.kind === "render"));
  const slots = profile.heroProjects ?? [profile.heroProject, "", ""];
  const chosen = slots.map((id, index) => slots.indexOf(id) === index
    ? eligible.find((project) => project.id === id)
    : undefined);
  const remaining = eligible.filter((project) => !chosen.includes(project));
  return chosen.map((project) => project ?? remaining.shift()).filter((project) => project !== undefined);
}
