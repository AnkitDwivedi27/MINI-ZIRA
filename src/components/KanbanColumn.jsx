import TaskCard from './TaskCard';

/**
 * KanbanColumn - displays a column with tasks of a specific status
 */
function KanbanColumn({
  title,
  status,
  tasks,
  getProjectId,
  allowTaskEdit,
  allowTaskDelete,
  onEditTask,
  onDeleteTask,
  onStatusChange,
}) {
  const columnTasks = tasks.filter((t) => t.status === status);

  return (
    <div className="kanban-column">
      <h3>{title}</h3>
      <div className="column-tasks">
        {columnTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            allowEdit={allowTaskEdit}
            allowDelete={allowTaskDelete}
            onEdit={(taskId, updates) =>
              onEditTask(getProjectId(task), taskId, updates)
            }
            onDelete={(taskId) =>
              onDeleteTask(getProjectId(task), taskId)
            }
            onStatusChange={(taskId, newStatus) =>
              onStatusChange(getProjectId(task), taskId, newStatus)
            }
          />
        ))}
      </div>
    </div>
  );
}

export default KanbanColumn;
