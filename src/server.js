require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const projectRoutes     = require('./routes/projects');
const storyRoutes       = require('./routes/stories');
const stakeholderRoutes = require('./routes/stakeholders');
const bpmRoutes         = require('./routes/bpm');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.use('/api/projects',     projectRoutes);
app.use('/api/stories',      storyRoutes);
app.use('/api/stakeholders', stakeholderRoutes);
app.use('/api/bpm',          bpmRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Erro interno do servidor' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`🚀 StoryMap API rodando na porta ${PORT}`));

module.exports = app;
