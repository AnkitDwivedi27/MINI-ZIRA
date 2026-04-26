import { useState } from 'react';
import KanbanColumn from './KanbanColumn';

/**
 * KanbanBoard - main board with 3 columns and add task form
 * onAddTask(projectId, taskPayload)
 * onEditTask / onDeleteTask / onStatusChange → (projectId, taskId, …)
 */
function KanbanBoard({
  project,
  showAddTask = false,
  requireAssignee = false,
  allowTaskEdit = true,
  allowTaskDelete = true,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newAssignee, setNewAssignee] = useState('');

  const getProjectId = (task) => task.__projectId ?? project?.id;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const assigneeTrim = newAssignee.trim();
    if (!newTitle.trim()) return;
    if (requireAssignee && !assigneeTrim) return;

    onAddTask(project.id, {
      title: newTitle.trim(),
      description: newDescription.trim(),
      priority: newPriority,
      assignee: assigneeTrim,
    });
    setNewTitle('');
    setNewDescription('');
    setNewPriority('medium');
    setNewAssignee('');
    setShowAddForm(false);
  };

  if (!project) {
    return (
      <main className="main-content">
        <p className="empty-state">Select a project or create one to get started.</p>
      </main>
    );
  }

  return (
    <main className="main-content">
      <div className="board-header">
        <h2>{project.name}</h2>
        {showAddTask && showAddForm ? (
          <form onSubmit={handleAddSubmit} className="add-task-form">
            <label>
              Title
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Task title"
                required
              />
            </label>
            <label>
              Description
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Task description"
                rows={2}
              />
            </label>
            <label>
              Priority
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label>
              Assign to (employee email)
              <input
                type="email"
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
                placeholder="employee@example.com"
                required={requireAssignee}
              />
            </label>
            <div className="form-actions">
              <button type="submit">Add Task</button>
              <button type="button" onClick={() => setShowAddForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : showAddTask ? (
          <button className="add-task-btn" onClick={() => setShowAddForm(true)}>
            + Add Task
          </button>
        ) : null}
      </div>
      <div className="kanban-board">
        <KanbanColumn
          title="Todo"
          status="todo"
          tasks={project.tasks}
          getProjectId={getProjectId}
          allowTaskEdit={allowTaskEdit}
          allowTaskDelete={allowTaskDelete}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
          onStatusChange={onStatusChange}
        />
        <KanbanColumn
          title="In Progress"
          status="in-progress"
          tasks={project.tasks}
          getProjectId={getProjectId}
          allowTaskEdit={allowTaskEdit}
          allowTaskDelete={allowTaskDelete}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
          onStatusChange={onStatusChange}
        />
        <KanbanColumn
          title="Done"
          status="done"
          tasks={project.tasks}
          getProjectId={getProjectId}
          allowTaskEdit={allowTaskEdit}
          allowTaskDelete={allowTaskDelete}
          onEditTask={onEditTask}
          onDeleteTask={onDeleteTask}
          onStatusChange={onStatusChange}
        />
      </div>
    </main>
  );
}

export default KanbanBoard;
