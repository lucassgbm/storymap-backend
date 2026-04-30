const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

exports.list = async (req, res, next) => {
  try {
    const stakeholders = await prisma.stakeholder.findMany({
      include: { _count: { select: { stories: true } } },
      orderBy: { name: 'asc' }
    });
    res.json(stakeholders);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { name, role, email, color, initials } = req.body;
    const s = await prisma.stakeholder.create({ data: { name, role, email, color, initials } });
    res.status(201).json(s);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { name, role, email, color, initials } = req.body;
    const s = await prisma.stakeholder.update({ where: { id: req.params.id }, data: { name, role, email, color, initials } });
    res.json(s);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    await prisma.stakeholder.delete({ where: { id: req.params.id } });
    res.json({ message: 'Stakeholder removido' });
  } catch (e) { next(e); }
};
