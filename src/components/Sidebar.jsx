import { useState } from 'react';

/**
 * Sidebar component - displays list of projects and allows creating new ones
 * Props: projects, selectedProjectId, onSelectProject, onAddProject
 */
function Sidebar({ projects, selectedProjectId, onSelectProject, onAddProject }) {
  const [showForm, setShowForm] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newProjectName.trim()) {
      onAddProject(newProjectName.trim());
      setNewProjectName('');
      setShowForm(false);
    }
  };

  return (
    <aside className="sidebar">
      <h2>Projects</h2>
      <ul className="project-list">
        {projects.map((project) => (
          <li key={project.id}>
            <button
              className={`project-item ${selectedProjectId === project.id ? 'active' : ''}`}
              onClick={() => onSelectProject(project.id)}
            >
              {project.name}
            </button>
          </li>
        ))}
      </ul>
      {showForm ? (
        <form onSubmit={handleSubmit} className="project-form">
          <input
            type="text"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            placeholder="Project name"
            autoFocus
          />
          <div className="form-actions">
            <button type="submit">Add</button>
            <button type="button" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button className="add-project-btn" onClick={() => setShowForm(true)}>
          + New Project
        </button>
      )}
    </aside>
  );
}

export default Sidebar;
