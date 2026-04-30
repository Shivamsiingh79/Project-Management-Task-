import { useState, useEffect } from 'react';
import api from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    overdueTasks: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch stats', err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="dashboard-container">
      <h2>Dashboard Overview</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <p className="stat-number">{stats.totalTasks}</p>
        </div>
        <div className="stat-card success">
          <h3>Completed Tasks</h3>
          <p className="stat-number">{stats.completedTasks}</p>
        </div>
        <div className="stat-card warning">
          <h3>Pending Tasks</h3>
          <p className="stat-number">{stats.pendingTasks}</p>
        </div>
        <div className="stat-card danger">
          <h3>Overdue Tasks</h3>
          <p className="stat-number">{stats.overdueTasks}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
