import { useState } from 'react';
import { Project } from './types';
import { getProjects } from './storage';
import HomePage from './pages/HomePage';
import ProjectPage from './pages/ProjectPage';

export default function App() {
  const [projects, setProjects] = useState<Project[]>(getProjects);
  const [activeId, setActiveId] = useState<string | null>(null);

  const refresh = () => setProjects(getProjects());

  const activeProject = projects.find((p) => p.id === activeId) ?? null;

  const handleUpdate = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  if (activeProject) {
    return (
      <ProjectPage
        project={activeProject}
        onBack={() => { setActiveId(null); refresh(); }}
        onUpdate={handleUpdate}
      />
    );
  }

  return (
    <HomePage
      projects={projects}
      onRefresh={refresh}
      onOpen={setActiveId}
    />
  );
}
