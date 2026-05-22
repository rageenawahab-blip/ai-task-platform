import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [inputText, setInputText] = useState('');
  const [operation, setOperation] = useState('uppercase');

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  // Fetch running/completed tasks
  const fetchTasks = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/tasks', { headers });
      setTasks(res.data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    }
  };

  // Poll for live task updates automatically every 3 seconds
  useEffect(() => {
    fetchTasks();
    const interval = setInterval(fetchTasks, 3000);
    return () => clearInterval(interval);
  }, []);

  // Submit new task to queue
  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/tasks', { title, inputText, operation }, { headers });
      setTitle('');
      setInputText('');
      fetchTasks();
    } catch (err) {
      alert('Error creating task: ' + err.message);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success': return 'green';
      case 'running': return 'orange';
      case 'failed': return 'red';
      default: return 'gray';
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: '0 auto' }}>
      <h2>AI Task Operations Dashboard</h2>
      
      {/* Task Creation Form */}
      <form onSubmit={handleCreateTask} style={{ background: '#f9f9f9', padding: '20px', borderRadius: '5px', marginBottom: '30px' }}>
        <h3>Create New Task</h3>
        <div style={{ marginBottom: '10px' }}>
          <input type="text" placeholder="Task Title" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ width: '100%', padding: '8px' }} />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <textarea placeholder="Enter text to process..." value={inputText} onChange={(e) => setInputText(e.target.value)} required style={{ width: '100%', padding: '8px', minHeight: '60px' }} />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ marginRight: '10px' }}>Operation: </label>
          <select value={operation} onChange={(e) => setOperation(e.target.value)} style={{ padding: '8px' }}>
            <option value="uppercase">Uppercase</option>
            <option value="lowercase">Lowercase</option>
            <option value="reverse">Reverse String</option>
            <option value="word_count">Word Count</option>
          </select>
        </div>
        <button type="submit" style={{ padding: '10px 20px', background: '#007BFF', color: 'white', border: 'none', cursor: 'pointer' }}>Run Task</button>
      </form>

      {/* Live Tasks Table */}
      <h3>Your Tasks List (Live Status Updates)</h3>
      <table border="1" cellPadding="10" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ background: '#eee' }}>
            <th>Title</th>
            <th>Operation</th>
            <th>Status</th>
            <th>Result</th>
            <th>Logs</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task._id}>
              <td><strong>{task.title}</strong></td>
              <td>{task.operation}</td>
              <td>
                <span style={{ color: getStatusColor(task.status), fontWeight: 'bold' }}>
                  {task.status.toUpperCase()}
                </span>
              </td>
              <td>{task.result || <em style={{ color: '#999' }}>Processing...</em>}</td>
              <td><pre style={{ margin: 0, fontSize: '11px', background: '#f0f0f0', padding: '5px' }}>{task.logs}</pre></td>
            </tr>
          ))}
          {tasks.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center' }}>No tasks found. Create one above!</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Dashboard;