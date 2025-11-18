const express = require('express');
const { Client } = require('pg');

const app = express();

app.get('/data', async (req, res) => {
  const client = new Client({
    host: 'database',      // Service name from docker-compose.yml
    port: 5432,            // PostgreSQL port inside container
    user: 'postgres',      // Username
    password: 'password',  // Password from docker-compose.yml
    database: 'postgres'   // Database name
  });
  
  try {
    await client.connect();
    const result = await client.query('SELECT * FROM users');
    await client.end();
    
    res.json({ users: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
