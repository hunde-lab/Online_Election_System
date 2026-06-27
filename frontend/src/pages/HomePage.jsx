import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div className="text-center py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        Welcome to Online Election System
      </h1>
      <p className="text-xl text-gray-600 mb-8">
        A secure platform for digital voting
      </p>
      <div className="space-x-4">
        <Link to="/voter/login" className="btn-primary">
          Voter Login
        </Link>
        <Link to="/results" className="btn-secondary">
          View Results
        </Link>
      </div>
    </div>
  );
};

export default HomePage;