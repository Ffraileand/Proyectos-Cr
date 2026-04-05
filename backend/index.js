const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: 'postgres',
  host: 'db',      // coincide con el servicio de postgres en compose.yaml
  database: 'notasdb',
  password: 'postgres',
  port: 5432
});

// Obtener notas (opcionalmente por carpeta)
app.get('/notes', async (req, res) => {
  const folder = req.query.folder || 'General'; // carpeta por defecto
  const result = await pool.query(
    'SELECT * FROM notes WHERE folder = $1 ORDER BY id',
    [folder]
  );
  res.json(result.rows);
});

// Crear nota con carpeta
app.post('/notes', async (req, res) => {
  const { text, folder } = req.body;
  const result = await pool.query(
    'INSERT INTO notes (text, folder) VALUES ($1, $2) RETURNING *',
    [text, folder || 'General']
  );
  res.json(result.rows[0]);
});

// Borrar nota por id
app.delete('/notes/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM notes WHERE id = $1', [id]);
  res.sendStatus(204);
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));