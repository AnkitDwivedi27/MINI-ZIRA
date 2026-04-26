import BoardPage from './BoardPage';

/**
 * Manager dashboard — same board UI as the main app (Sidebar + KanbanBoard via BoardPage).
 */
function ManagerDashboard(props) {
  return <BoardPage {...props} />;
}

export default ManagerDashboard;
