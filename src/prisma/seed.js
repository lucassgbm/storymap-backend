const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const project1 = await prisma.project.create({
    data: { name: 'App Mobile', description: 'Aplicativo mobile para clientes', color: '#185FA5' }
  });
  const project2 = await prisma.project.create({
    data: { name: 'Portal Admin', description: 'Painel administrativo interno', color: '#639922' }
  });

  const carlos = await prisma.stakeholder.create({ data: { name: 'Carlos', role: 'Product Owner', email: 'carlos@empresa.com', color: '#B5D4F4', initials: 'PO' } });
  const ana    = await prisma.stakeholder.create({ data: { name: 'Ana', role: 'Design', email: 'ana@empresa.com', color: '#CECBF6', initials: 'DE' } });
  const lucas  = await prisma.stakeholder.create({ data: { name: 'Lucas', role: 'QA', email: 'lucas@empresa.com', color: '#F5C4B3', initials: 'QA' } });
  const mari   = await prisma.stakeholder.create({ data: { name: 'Mariana', role: 'Back-end', email: 'mariana@empresa.com', color: '#9FE1CB', initials: 'BE' } });

  const story1 = await prisma.userStory.create({
    data: {
      projectId: project1.id, code: 'US-04', title: 'Login com redes sociais',
      asA: 'usuário do aplicativo',
      iWant: 'fazer login usando minha conta Google ou Apple',
      soThat: 'não precise criar uma senha nova',
      context: 'Os usuários abandonam o cadastro quando precisam criar credenciais. Oferecendo login social, reduzimos a fricção no onboarding e aumentamos a taxa de conversão.',
      category: 'Autenticação', priority: 'HIGH', status: 'IN_PROGRESS', storyPoints: 5,
      stakeholders: { create: [{ stakeholderId: carlos.id }, { stakeholderId: ana.id }, { stakeholderId: lucas.id }, { stakeholderId: mari.id }] },
      acceptanceCriteria: {
        create: [
          { description: 'O botão "Entrar com Google" exibe a tela de seleção de conta Google', completed: true, order: 1 },
          { description: 'Após autenticação, o usuário é redirecionado para a tela inicial', completed: true, order: 2 },
          { description: 'O sistema cria uma conta automaticamente se o e-mail não estiver cadastrado', completed: false, order: 3 },
          { description: 'Erro de rede exibe mensagem amigável sem travar o app', completed: false, order: 4 }
        ]
      }
    }
  });

  const story2 = await prisma.userStory.create({
    data: {
      projectId: project1.id, code: 'US-03', title: 'Checkout com Pix',
      asA: 'comprador no app',
      iWant: 'pagar meu pedido via Pix com QR Code gerado na hora',
      soThat: 'o pagamento seja instantâneo e sem precisar de cartão',
      context: 'Pix é o método de pagamento preferido por 60% dos usuários brasileiros. Implementar essa funcionalidade aumenta conversão de checkout.',
      category: 'Pagamentos', priority: 'HIGH', status: 'DONE', storyPoints: 8,
      stakeholders: { create: [{ stakeholderId: carlos.id }, { stakeholderId: lucas.id }, { stakeholderId: mari.id }] },
      acceptanceCriteria: {
        create: [
          { description: 'QR Code Pix é gerado em menos de 2 segundos após confirmar pedido', completed: true, order: 1 },
          { description: 'QR Code expira em 30 minutos com aviso visual ao usuário', completed: true, order: 2 },
          { description: 'Pagamento confirmado atualiza status do pedido em tempo real', completed: true, order: 3 }
        ]
      }
    }
  });

  await prisma.userStory.create({
    data: {
      projectId: project1.id, code: 'US-05', title: 'Alertas de pedido em tempo real',
      asA: 'cliente com pedido ativo',
      iWant: 'receber notificações push sobre mudanças no status do meu pedido',
      soThat: 'saiba exatamente onde meu pedido está sem precisar abrir o app',
      context: 'Usuários reclamam de falta de transparência no rastreamento. Push notifications reduzem contato com suporte em até 40%.',
      category: 'Notificações', priority: 'MEDIUM', status: 'TODO', storyPoints: 3,
      stakeholders: { create: [{ stakeholderId: carlos.id }, { stakeholderId: ana.id }, { stakeholderId: mari.id }] },
      acceptanceCriteria: {
        create: [
          { description: 'Notificação é enviada quando pedido muda de status (confirmado, saiu para entrega, entregue)', completed: false, order: 1 },
          { description: 'Usuário pode desativar notificações por tipo nas configurações', completed: false, order: 2 },
          { description: 'Notificação abre diretamente a tela de rastreamento do pedido ao ser clicada', completed: false, order: 3 }
        ]
      }
    }
  });

  await prisma.userStory.create({
    data: {
      projectId: project1.id, code: 'US-02', title: 'Editar dados cadastrais',
      asA: 'usuário autenticado',
      iWant: 'atualizar meu nome, e-mail e telefone pelo app',
      soThat: 'meus dados estejam sempre corretos para entrega e contato',
      category: 'Perfil', priority: 'LOW', status: 'DONE', storyPoints: 2,
      stakeholders: { create: [{ stakeholderId: ana.id }, { stakeholderId: lucas.id }] },
      acceptanceCriteria: {
        create: [
          { description: 'Campos nome, e-mail e telefone são editáveis no perfil', completed: true, order: 1 },
          { description: 'E-mail novo requer confirmação por link antes de ser atualizado', completed: true, order: 2 },
          { description: 'Alterações são salvas com feedback visual de sucesso ou erro', completed: true, order: 3 }
        ]
      }
    }
  });

  await prisma.bpmDiagram.create({
    data: {
      storyId: story1.id, name: 'Fluxo de Login Social', generated: true,
      nodes: JSON.stringify([
        { id: 'start', type: 'event', position: { x: 50, y: 150 }, data: { label: 'Início', eventType: 'start' } },
        { id: 'task1', type: 'task', position: { x: 160, y: 130 }, data: { label: 'Abre tela de login', lane: 'App' } },
        { id: 'task2', type: 'task', position: { x: 320, y: 130 }, data: { label: 'Clica em "Google"', lane: 'Usuário' } },
        { id: 'gw1',   type: 'gateway', position: { x: 480, y: 140 }, data: { label: 'Tem conta?' } },
        { id: 'task3', type: 'task', position: { x: 590, y: 100 }, data: { label: 'Autentica conta existente', lane: 'Sistema' } },
        { id: 'task4', type: 'task', position: { x: 590, y: 200 }, data: { label: 'Cria nova conta', lane: 'Sistema' } },
        { id: 'task5', type: 'task', position: { x: 760, y: 130 }, data: { label: 'Redireciona para home', lane: 'App' } },
        { id: 'end',   type: 'event', position: { x: 920, y: 150 }, data: { label: 'Fim', eventType: 'end' } }
      ]),
      edges: JSON.stringify([
        { id: 'e1', source: 'start', target: 'task1' },
        { id: 'e2', source: 'task1', target: 'task2' },
        { id: 'e3', source: 'task2', target: 'gw1' },
        { id: 'e4', source: 'gw1', target: 'task3', label: 'Sim' },
        { id: 'e5', source: 'gw1', target: 'task4', label: 'Não' },
        { id: 'e6', source: 'task3', target: 'task5' },
        { id: 'e7', source: 'task4', target: 'task5' },
        { id: 'e8', source: 'task5', target: 'end' }
      ])
    }
  });

  console.log('✅ Seed concluído!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
