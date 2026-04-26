import { useMemo } from 'react';
import KanbanBoard from '../components/KanbanBoard';
import { useAuth } from '../auth/AuthContext';

function normalizeEmail(value) {
  return (value || '').trim().toLowerCase();
}


function EmployeeDashboard({
  projects,
  onEditTask,
  onDeleteTask,
  onStatusChange,
}) {
  const { user } = useAuth();
  const myEmail = normalizeEmail(user?.email);

  const assignedProject = useMemo(() => {
    const tasks = projects.flatMap((p) =>
      p.tasks
        .filter(
          (t) => normalizeEmail(t.assignee) === myEmail && myEmail !== ''
        )
        .map((t) => ({
          ...t,
          __projectId: p.id,
          __projectName: p.name,
        }))
    );

    return {
      id: 'my-assignments',
      name: 'My assigned tasks',
      tasks,
    };
  }, [projects, myEmail]);

  if (assignedProject.tasks.length === 0) {
    return (
      <div className="app-body">
        <main className="main-content">
          <p className="empty-state">
            No tasks assigned to you yet. Tasks appear here when a manager assigns
            them using your login email.
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="app-body">
      <KanbanBoard
        project={assignedProject}
        showAddTask={false}
        requireAssignee={false}
        allowTaskEdit={false}
        allowTaskDelete={false}
        onAddTask={() => {}}
        onEditTask={onEditTask}
        onDeleteTask={onDeleteTask}
        onStatusChange={onStatusChange}
      />
    </div>
  );
}

export default EmployeeDashboard;
