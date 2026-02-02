import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../components/useAuth';

export default function Home() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    
    if (!user) {
      navigate('/Register');
    } else {
      navigate('/HausmeisterDashboard');
    }
  }, [user, loading, navigate]);

  return null;
}