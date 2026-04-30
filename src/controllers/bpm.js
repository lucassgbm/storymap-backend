const { PrismaClient } = require('@prisma/client');
const Groq = require('groq-sdk');

const prisma  = new PrismaClient();
const client  = new Groq({ apiKey: process.env.GROQ_API_KEY });

exports.getByStory = async (req, res, next) => {
  try {
    const diagrams = await prisma.bpmDiagram.findMany({
      where: { storyId: req.params.storyId },
      orderBy: { createdAt: 'desc' }
    });
    res.json(diagrams);
  } catch (e) { next(e); }
};

exports.generate = async (req, res, next) => {
  try {
    const { storyId } = req.params;
    const story = await prisma.userStory.findUnique({
      where: { id: storyId },
      include: { acceptanceCriteria: { orderBy: { order: 'asc' } } }
    });
    if (!story) return res.status(404).json({ error: 'História não encontrada' });

    const criteriaText = story.acceptanceCriteria
      .map((ac, i) => `${i + 1}. ${ac.description}`)
      .join('\n');

    const prompt = `Você é um especialista em modelagem de processos BPM (Business Process Model).

Com base na história de usuário abaixo, gere um diagrama de fluxo BPM no formato JSON compatível com React Flow.

HISTÓRIA DE USUÁRIO:
- Título: ${story.title}
- Como: ${story.asA}
- Quero: ${story.iWant}
- Para que: ${story.soThat}
- Contexto: ${story.context || 'Não informado'}
- Critérios de aceite:
${criteriaText}

REGRAS PARA O DIAGRAMA:
1. Crie nós (nodes) representando cada etapa do processo
2. Use os tipos: "startEvent" (início), "endEvent" (fim), "task" (tarefa), "gateway" (decisão/gateway)
3. Posicione os nós em um layout horizontal limpo, espaçado de 200px em x e centralizado em y
4. Para gateways, crie ramificações e depois un-las em um nó de junção
5. Adicione "lane" aos nós de tarefa indicando o responsável: "Usuário", "Sistema", "App" ou "Externo"
6. Máximo de 10 nós para manter clareza

Retorne SOMENTE um JSON válido com este formato:
{
  "name": "nome curto do diagrama",
  "nodes": [
    { "id": "start", "type": "startEvent", "position": { "x": 50, "y": 200 }, "data": { "label": "Início" } },
    { "id": "task1", "type": "task", "position": { "x": 250, "y": 180 }, "data": { "label": "Nome da tarefa", "lane": "Usuário" } },
    { "id": "gw1", "type": "gateway", "position": { "x": 450, "y": 180 }, "data": { "label": "Condição?" } },
    { "id": "end", "type": "endEvent", "position": { "x": 850, "y": 200 }, "data": { "label": "Fim" } }
  ],
  "edges": [
    { "id": "e1", "source": "start", "target": "task1", "label": "" },
    { "id": "e2", "source": "task1", "target": "gw1", "label": "" },
    { "id": "e3", "source": "gw1", "target": "end", "label": "Sim" }
  ]
}`;

    const message = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }]
    });

    let raw = message.choices[0].message.content.trim();
    raw = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const diagram = JSON.parse(raw);

    const saved = await prisma.bpmDiagram.create({
      data: {
        storyId,
        name: diagram.name || `Diagrama - ${story.title}`,
        nodes: JSON.stringify(diagram.nodes),
        edges: JSON.stringify(diagram.edges),
        generated: true
      }
    });

    res.status(201).json(saved);
  } catch (e) { next(e); }
};

exports.update = async (req, res, next) => {
  try {
    const { nodes, edges, name } = req.body;
    const diagram = await prisma.bpmDiagram.update({
      where: { id: req.params.id },
      data: {
        name,
        nodes: JSON.stringify(nodes),
        edges: JSON.stringify(edges),
        generated: false
      }
    });
    res.json(diagram);
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    await prisma.bpmDiagram.delete({ where: { id: req.params.id } });
    res.json({ message: 'Diagrama removido' });
  } catch (e) { next(e); }
};
