const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const include = {
  project: { select: { id: true, name: true, color: true } },
  acceptanceCriteria: { orderBy: { order: 'asc' } },
  stakeholders: { include: { stakeholder: true } },
  bpmDiagrams: { orderBy: { createdAt: 'desc' }, take: 1 }
};

exports.list = async (req, res, next) => {
  try {
    const { projectId, status, priority, search } = req.query;
    const where = {};
    if (projectId) where.projectId = projectId;
    if (status)    where.status    = status;
    if (priority)  where.priority  = priority;
    if (search)    where.title     = { contains: search };

    const stories = await prisma.userStory.findMany({
      where,
      include: {
        project: { select: { id: true, name: true, color: true } },
        acceptanceCriteria: true,
        stakeholders: { include: { stakeholder: true } },
        _count: { select: { bpmDiagrams: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(stories);
  } catch (e) { next(e); }
};

exports.getOne = async (req, res, next) => {
  try {
    const story = await prisma.userStory.findUnique({ where: { id: req.params.id }, include });
    if (!story) return res.status(404).json({ error: 'História não encontrada' });
    res.json(story);
  } catch (e) { next(e); }
};

exports.create = async (req, res, next) => {
  try {
    const { projectId, code, title, asA, iWant, soThat, context, priority, status, category, storyPoints, stakeholderIds, acceptanceCriteria } = req.body;
    const story = await prisma.userStory.create({
      data: {
        projectId, code, title, asA, iWant, soThat, context, priority, status, category,
        storyPoints: storyPoints ? parseInt(storyPoints) : null,
        stakeholders: stakeholderIds?.length
          ? { create: stakeholderIds.map(id => ({ stakeholderId: id })) }
          : undefined,
        acceptanceCriteria: acceptanceCriteria?.length
          ? { create: acceptanceCriteria.map((ac, i) => ({ description: ac.description, order: i + 1 })) }
          : undefined
      },
      include
    });
    res.status(201).json(story);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { title, asA, iWant, soThat, context, priority, status, category, storyPoints, stakeholderIds } = req.body;
    const data = { title, asA, iWant, soThat, context, priority, status, category };
    if (storyPoints !== undefined) data.storyPoints = storyPoints ? parseInt(storyPoints) : null;

    if (stakeholderIds !== undefined) {
      await prisma.storyStakeholder.deleteMany({ where: { storyId: req.params.id } });
      data.stakeholders = stakeholderIds.length
        ? { create: stakeholderIds.map(id => ({ stakeholderId: id })) }
        : undefined;
    }

    const story = await prisma.userStory.update({ where: { id: req.params.id }, data, include });
    res.json(story);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    await prisma.userStory.delete({ where: { id: req.params.id } });
    res.json({ message: 'História removida com sucesso' });
  } catch (e) { next(e); }
};

exports.updateCriteria = async (req, res, next) => {
  try {
    const { id: storyId } = req.params;
    const { criteria } = req.body;

    await prisma.acceptanceCriteria.deleteMany({ where: { storyId } });
    const created = await prisma.acceptanceCriteria.createMany({
      data: criteria.map((c, i) => ({ storyId, description: c.description, completed: c.completed ?? false, order: i + 1 }))
    });
    res.json({ count: created.count });
  } catch (e) { next(e); }
};

exports.toggleCriteria = async (req, res, next) => {
  try {
    const ac = await prisma.acceptanceCriteria.findUnique({ where: { id: req.params.criteriaId } });
    if (!ac) return res.status(404).json({ error: 'Critério não encontrado' });
    const updated = await prisma.acceptanceCriteria.update({
      where: { id: req.params.criteriaId },
      data: { completed: !ac.completed }
    });
    res.json(updated);
  } catch (e) { next(e); }
};
