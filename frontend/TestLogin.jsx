import React, { useState } from 'react';

function TestLogin() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const testLogin = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/voters/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fayda_id: 'FAYDA001',
          date_of_birth: '1990-01-01'
        })
      });
      
      const data = await response.json();
      console.log('Raw response:', data);
      setResult(data);
      
      if (data.success) {
        localStorage.setItem('voterToken', data.data.token);
        alert('Login successful! Token saved. Check console.');
      } else {
        alert('Login failed: ' + data.error);
      }
    } catch (err) {
      console.error('Error:', err);
      setError(err);
      alert('Error: ' + err.message);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Test Login</h1>
      <button 
        onClick={testLogin}
        className="bg-blue-600 text-white px-4 py-2 rounded"
      >
        Test Login
      </button>
      
      {result && (
        <pre className="mt-4 p-4 bg-gray-100 rounded overflow-auto">
          {JSON.stringify(result, null, 2)}
        </pre>
      )}
      
      {error && (
        <pre className="mt-4 p-4 bg-red-100 text-red-800 rounded">
          Error: {error.message}
        </pre>
      )}
    </div>
  );
}

export default TestLogin;