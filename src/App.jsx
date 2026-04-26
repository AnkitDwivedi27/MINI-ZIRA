import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';

import PrivateRoute from './components/PrivateRoute';
import { AuthProvider, useAuth } from './auth/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ManagerDashboard from './pages/ManagerDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';

import { createProject, addTask, deleteTask, getProjects, patchTask } from './api/projects';

import './styles/App.css';

function DashboardNav() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout().finally(() => navigate('/login', { replace: true }));
  };

  if (!user) return null;

  return (
    <header className="header">
      <h1>Mini Jira</h1>
      <div className="topbar-right">
        <span className="topbar-email">{user.email}</span>
        <span className="topbar-role">{user.role}</span>
        <button type="button" className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}

function AppRoutes() {
  const { user, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  async function refetchProjects() {
    const next = await getProjects();
    setProjects(next);
    setSelectedProjectId((current) => {
      if (current && next.some((p) => p.id === current)) return current;
      return next[0]?.id ?? null;
    });
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setProjects([]);
      setSelectedProjectId(null);
      return;
    }
    refetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user?.id]);

  const handleSelectProject = (id) => setSelectedProjectId(id);

  const handleAddProject = async (name) => {
    const created = await createProject({ name });
    await refetchProjects();
    setSelectedProjectId(created.id);
  };

  const handleAddTask = async (projectId, taskData) => {
    await addTask({
      projectId,
      title: taskData.title,
      description: taskData.description || '',
      priority: taskData.priority || 'medium',
      assignee: (taskData.assignee || '').trim(),
    });
    await refetchProjects();
  };

  const handleEditTask = async (projectId, taskId, updates) => {
    await patchTask({
      projectId,
      taskId,
      updates: {
        title: updates.title,
        description: updates.description,
        priority: updates.priority,
        assignee: updates.assignee,
      },
    });
    await refetchProjects();
  };

  const handleDeleteTask = async (projectId, taskId) => {
    await deleteTask({ projectId, taskId });
    await refetchProjects();
  };

  const handleStatusChange = async (projectId, taskId, newStatus) => {
    await patchTask({
      projectId,
      taskId,
      updates: { status: newStatus },
    });
    await refetchProjects();
  };

  const managerBoardProps = {
    projects,
    selectedProjectId,
    selectedProject,
    onSelectProject: handleSelectProject,
    onAddProject: handleAddProject,
    onAddTask: handleAddTask,
    onEditTask: handleEditTask,
    onDeleteTask: handleDeleteTask,
    onStatusChange: handleStatusChange,
  };

  const employeeBoardProps = {
    onEditTask: handleEditTask,
    onDeleteTask: handleDeleteTask,
    onStatusChange: handleStatusChange,
  };

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/manager-dashboard"
        element={
          <PrivateRoute requiredRole="manager">
            <div className="app">
              <DashboardNav />
              <ManagerDashboard {...managerBoardProps} />
            </div>
          </PrivateRoute>
        }
      />
      <Route
        path="/employee-dashboard"
        element={
          <PrivateRoute requiredRole="employee">
            <div className="app">
              <DashboardNav />
              <EmployeeDashboard
                projects={projects}
                {...employeeBoardProps}
              />
            </div>
          </PrivateRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
