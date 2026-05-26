import React, { useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from './services/api';

const socket = io('http://localhost:5000');

export default function App() {
  const [role, setRole] = useState('Reception');
  const [department, setDepartment] = useState('Doctor');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [queue, setQueue] = useState([]);
  const [settings, setSettings] = useState({ tvMode: 'MIRRORED', tvRouting: { tv1: ['Doctor','Counseling'], tv2: ['Lab','Pharmacy'] } });

  const authedApi = useMemo(() => ({
    get: (u) => api.get(u, { headers: { Authorization: `Bearer ${token}` } }),
    post: (u,b) => api.post(u,b, { headers: { Authorization: `Bearer ${token}` } }),
    put: (u,b) => api.put(u,b, { headers: { Authorization: `Bearer ${token}` } })
  }), [token]);

  useEffect(() => {
    socket.on('queue:update', setQueue);
    socket.on('tv:settings', setSettings);
    return () => { socket.off('queue:update'); socket.off('tv:settings'); };
  }, []);

  const login = async (email) => {
    const res = await api.post('/auth/login', { email, password: 'Password123!' });
    setToken(res.data.token); localStorage.setItem('token', res.data.token);
    setRole(res.data.user.role); if (res.data.user.department) setDepartment(res.data.user.department);
    const [q, s] = await Promise.all([authedApi.get('/queue/state'), authedApi.get('/settings')]);
    setQueue(q.data); setSettings(s.data);
  };

  const register = async () => {
    await authedApi.post('/queue/register', { patientName: `Patient ${Date.now()%1000}`, department });
  };

  return <div style={{fontFamily:'sans-serif', padding:20}}>
    <h2>Queue Management System</h2>
    <p>Role: {role}</p>
    <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
      <button onClick={()=>login('admin@hospital.local')}>Login Admin</button>
      <button onClick={()=>login('reception@hospital.local')}>Login Reception</button>
      <button onClick={()=>login('doctor@hospital.local')}>Login Doctor</button>
      <button onClick={()=>login('tv1@hospital.local')}>Login TV</button>
    </div>
    {role==='Reception' && <div><h3>Reception Dashboard</h3><button onClick={register}>Register + Generate Token</button></div>}
    {role==='Staff' && <div><h3>Staff Interface - {department}</h3>
      <button onClick={()=>authedApi.post(`/queue/${department}/call-next`)}>Call Next</button>
    </div>}
    {role==='Admin' && <div><h3>Admin TV Settings</h3>
      <button onClick={()=>authedApi.put('/settings/tv',{tvMode:'MIRRORED'})}>Mode A Mirrored</button>
      <button onClick={()=>authedApi.put('/settings/tv',{tvMode:'TARGETED', tvRouting: settings.tvRouting})}>Mode B Targeted</button>
    </div>}
    <h3>TV Display Preview ({settings.tvMode})</h3>
    <ul>{queue.map(q=><li key={q.token}>{q.token} - {q.currentDepartment} - {q.status}</li>)}</ul>
  </div>;
}
