/**
 * BoardPage - main page containing sidebar and kanban board
 * Receives all state and handlers from App
 */
import Sidebar from '../components/Sidebar';
import KanbanBoard from '../components/KanbanBoard';

function BoardPage({
  projects,
  selectedProjectId,
  selectedProject,
  onSelectProject,
  onAddProject,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onStatusChange,
}) {
  return (
    <div className="app-body">
      <Sidebar
        projects={projects}
        selectedProjectId={selectedProjectId}
        onSelectProject={onSelectProject}
        onAddProject={onAddProject}
      />
      <KanbanBoard
        project={selectedProject}
        showAddTask
        requireAssignee
        allowTaskEdit
        allowTaskDelete
        onAddTask={onAddTask}
        onEditTask={onEditTask}
        onDeleteTask={onDeleteTask}
        onStatusChange={onStatusChange}
      />
    </div>
  );
}

export default BoardPage;
