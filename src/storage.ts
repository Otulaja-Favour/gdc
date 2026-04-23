import { Project } from './types';

const KEY = 'ofcedsecure_slide';

export function getProjects(): Project[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects: Project[]): void {
  localStorage.setItem(KEY, JSON.stringify(projects));
}

export function createProject(name: string): Project {
  const projects = getProjects();
  const newProject: Project = {
    id: crypto.randomUUID(),
    name,
    createdAt: Date.now(),
    slides: [],
  };
  saveProjects([...projects, newProject]);
  return newProject;
}

export function updateProject(updated: Project): void {
  const projects = getProjects().map((p) => (p.id === updated.id ? updated : p));
  saveProjects(projects);
}

export function deleteProject(id: string): void {
  saveProjects(getProjects().filter((p) => p.id !== id));
}
