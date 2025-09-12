// This page now redirects to Home - the old Index has been replaced with a proper home page

import React from 'react';
import { Navigate } from 'react-router-dom';

const Index = () => {
  return <Navigate to="/" replace />;
};

export default Index;
