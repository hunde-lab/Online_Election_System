const express = require('express');
const app = express();

app.get('/', (req, res) => {
    res.json({ message: 'Server is working!' });
});

// Test 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
});

app.listen(5000, () => {
    console.log('Test server running on port 5000');
});