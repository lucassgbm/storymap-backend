const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.list = async (req, res, next) => {
  try {
    const projects = await prisma.project.findMany({
      include: { _count: { select: { stories: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(projects);
  } catch (e) { next(e); }
};

exports.getOne = async (req, res, next) => {
  try {
    const project = await prisma.project.findUnique({
      where: { id: req.params.id },
      include: { stories: { include: { _count: { select: { acceptanceCriteria: true } } } } }
    });
    if (!project) return res.status(404).json({ error: 'Projeto não encontrado' });
    res.json(project);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, description, color } = req.body;
    const project = await prisma.project.create({ data: { name, description, color } });
    res.status(201).json(project);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { name, description, color } = req.body;
    const project = await prisma.project.update({ where: { id: req.params.id }, data: { name, description, color } });
    res.json(project);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    await prisma.project.delete({ where: { id: req.params.id } });
    res.json({ message: 'Projeto removido' });
  } catch (e) { next(e); }
};

exports.stats = async (req, res, next) => {
  try {
    const stories = await prisma.userStory.findMany({
      where: { projectId: req.params.id },
      select: { status: true, priority: true, storyPoints: true }
    });
    const total = stories.length;
    const byStatus = stories.reduce((acc, s) => { acc[s.status] = (acc[s.status] || 0) + 1; return acc; }, {});
    const byPriority = stories.reduce((acc, s) => { acc[s.priority] = (acc[s.priority] || 0) + 1; return acc; }, {});
    const totalPoints = stories.reduce((sum, s) => sum + (s.storyPoints || 0), 0);
    res.json({ total, byStatus, byPriority, totalPoints });
  } catch (e) { next(e); }
};
