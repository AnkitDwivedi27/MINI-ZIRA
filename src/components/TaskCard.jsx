/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';


function TaskCard({
  task,
  allowEdit = true,
  allowDelete = true,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const [showEditForm, setShowEditForm] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description);
  const [editPriority, setEditPriority] = useState(task.priority);
  const [editAssignee, setEditAssignee] = useState(task.assignee || '');

  useEffect(() => {
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditPriority(task.priority);
    setEditAssignee(task.assignee || '');
  }, [task]);

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (editTitle.trim()) {
      onEdit(task.id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        priority: editPriority,
        assignee: editAssignee.trim(),
      });
      setShowEditForm(false);
    }
  };

  if (showEditForm && allowEdit) {
    return (
      <div className="task-card task-card-editing">
        <form onSubmit={handleEditSubmit}>
          <label>
            Title
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              rows={3}
            />
          </label>
          <label>
            Priority
            <select
              value={editPriority}
              onChange={(e) => setEditPriority(e.target.value)}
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
              value={editAssignee}
              onChange={(e) => setEditAssignee(e.target.value)}
              placeholder="employee@example.com"
            />
          </label>
          <div className="form-actions">
            <button type="submit">Save</button>
            <button type="button" onClick={() => setShowEditForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={`task-card priority-${task.priority}`}>
      {task.__projectName ? (
        <p
          style={{
            margin: '0 0 6px 0',
            fontSize: '0.8rem',
            color: '#64748b',
          }}
        >
          Project: {task.__projectName}
        </p>
      ) : null}
      <h4>{task.title}</h4>
      {task.description && <p>{task.description}</p>}
      {task.assignee ? (
        <p
          style={{
            margin: '0 0 8px 0',
            fontSize: '0.8rem',
            color: '#475569',
          }}
        >
          Assigned to: {task.assignee}
        </p>
      ) : null}
      <span className="priority-badge">{task.priority}</span>
      <div className="task-actions">
        <label>
          Status
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
          >
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        </label>
        {(allowEdit || allowDelete) && (
          <div className="task-buttons">
            {allowEdit ? (
              <button type="button" onClick={() => setShowEditForm(true)}>
                Edit
              </button>
            ) : null}
            {allowDelete ? (
              <button
                type="button"
                onClick={() => onDelete(task.id)}
                className="delete-btn"
              >
                Delete
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

export default TaskCard;
