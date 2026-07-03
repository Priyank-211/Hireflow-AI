import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Candidates don't need a separate AI Screening page — redirect to My Applications
const AIScreening = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/my-applications', { replace: true });
  }, [navigate]);

  return null;
};

export default AIScreening;
