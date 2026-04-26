import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../auth/AuthContext';
import '../styles/Home.css';

function Home() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    navigate(user.role === 'manager' ? '/manager-dashboard' : '/employee-dashboard', {
      replace: true,
    });
  }, [loading, user, navigate]);

  if (loading) return null;

  return (
    <div className="homePage">
      <header className="homeHeader">
        <div className="homeBrand">Mini Jira</div>
        <div className="homeHeaderActions">
          <button className="homeBtn homeBtnGhost" onClick={() => navigate('/login')}>
            Sign in
          </button>
          <button className="homeBtn" onClick={() => navigate('/signup')}>
            Sign up
          </button>
        </div>
      </header>

      <main className="homeMain">
        <section className="homeHero">
          <h1 className="homeTitle">A simple project tracker.</h1>
          <p className="homeSubtitle">
            Create projects, add tasks, and track progress on a Kanban board. Sign up to get
            started.
          </p>
          <div className="homeCtas">
            <button className="homeBtn" onClick={() => navigate('/signup')}>
              Create account
            </button>
            <button className="homeBtn homeBtnGhost" onClick={() => navigate('/login')}>
              Sign in
            </button>
          </div>
        </section>
      </main>

      <footer className="homeFooter">
        <p>© {new Date().getFullYear()} Mini Jira</p>
      </footer>
    </div>
  );
}

export default Home;

