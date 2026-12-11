/**
 * Explicação do Arquivo [server.ts]
 * 
 * Arquivo principal do servidor Express.
 * Configura middlewares, rotas e inicia o servidor.
 * 
 * Responsabilidades:
 * - Inicializar Express e middlewares
 * - Configurar CORS, Helmet, Rate Limiting
 * - Registrar todas as rotas da API
 * - Tratar erros globais
 * - Conectar ao banco de dados via Prisma
 */

// Força IPv4 na resolução DNS (resolve ENETUNREACH com IPv6 no Railway)
import dns from 'dns';
dns.setDefaultResultOrder('ipv4first');

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet, { contentSecurityPolicy } from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import dotenv from 'dotenv';

// Carrega variáveis de ambiente
dotenv.config();

// Importa rotas
import authRoutes from './routes/auth.routes';
import clienteAuthRoutes from './routes/cliente-auth.routes';
import pedidoRoutes from './routes/pedido.routes';
import pagamentoRoutes from './routes/pagamento.routes';
import webhookRoutes from './routes/webhook.routes';
import excursaoRoutes from './routes/excursao.routes';
import excursaoPedagogicaRoutes from './routes/excursao-pedagogica.routes';
import postRoutes from './routes/post.routes';
import uploadRoutes from './routes/upload.routes';
import paymentConfigRoutes from './routes/payment-config.routes';
import adminPaymentRoutes from './routes/admin-payment.routes';
import publicRoutes from './routes/public.routes';
import equipeRoutes from './routes/equipe.routes';
import listaAlunosRoutes from './routes/lista-alunos.routes';
import listagemConvencionalRoutes from './routes/listagem-convencional.routes';
import categoriasExcursaoRoutes from './routes/categorias-excursao.routes';
import sincronizacaoGestaoRoutes from './routes/sincronizacao-gestao.routes';
import dashboardRoutes from './routes/dashboard.routes';
import adminEmailRoutes from './routes/admin-email.routes';
import documentosRoutes from './routes/documentos.routes';
import autoresRoutes from './routes/autores.routes';
import contatoRoutes from './routes/contato.routes';

// Importa utilitários
import { prisma } from './config/database';
import { logger } from './utils/logger';
import { ApiError } from './utils/api-error';
import requestLoggerMiddleware from './middleware/request-logger.middleware';
import { healthCheckAsaas } from './config/asaas';
import { healthCheckEmail } from './config/email';
import { iniciarVarreduraPixVencidos } from './jobs/expirar-pix.job';
import { iniciarVarreduraAssinaturasVencidas } from './jobs/expirar-assinatura.job';

const app = express();
const PORT = process.env.PORT || 3001;

/**
 * Explicação da função [origensR2]
 * Devolve a origem da URL pública do R2 para liberar no CSP.
 *
 * Sem isto o navegador bloqueia as imagens: o backend responde normalmente,
 * o log fica limpo e as fotos simplesmente não aparecem — falha difícil de
 * diagnosticar. Deriva da variável de ambiente para acompanhar o bucket de
 * cada ambiente, em vez de fixar um domínio no código.
 */
function origensR2(): string[] {
  const url = process.env.R2_PUBLIC_URL?.trim();
  if (!url) return [];
  try {
    return [new URL(url).origin];
  } catch {
    logger.warn(`[CSP] R2_PUBLIC_URL inválida; imagens do R2 serão bloqueadas pelo navegador: ${url}`);
    return [];
  }
}

// ===========================================
// MIDDLEWARES GLOBAIS
// ===========================================

// Configurar trust proxy (necessário para Railway e outros ambientes com proxy reverso)
// Isso permite que o Express reconheça o IP real do cliente através do header X-Forwarded-For
app.set('trust proxy', 1);

// Helmet para segurança
const defaultDirectives = contentSecurityPolicy.getDefaultDirectives();
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  contentSecurityPolicy: {
    directives: {
      ...defaultDirectives,
      "frame-src": ["'self'", "https://heyzine.com", "https://*.heyzine.com", "https://www.youtube.com", "https://www.youtube-nocookie.com", "https://sandbox.clicksign.com", "https://app.clicksign.com"],
      "child-src": ["'self'", "https://heyzine.com", "https://*.heyzine.com", "https://www.youtube.com", "https://www.youtube-nocookie.com", "https://sandbox.clicksign.com", "https://app.clicksign.com"],
      "script-src": ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://www.googletagmanager.com", "https://*.googletagmanager.com", "https://www.google-analytics.com", "https://ssl.google-analytics.com", "https://cdnjs.cloudflare.com", "https://cdn-public-library.clicksign.com", "https://unpkg.com"],
      "script-src-attr": ["'unsafe-inline'"],
      "connect-src": ["'self'", "https://www.google-analytics.com", "https://*.google-analytics.com", "https://*.analytics.google.com", "https://*.googletagmanager.com", "https://*.g.doubleclick.net", "https://avoarturismo.com.br", "http://localhost:3001", "http://localhost:3000"],
      "img-src": ["'self'", "data:", "blob:", ...origensR2(), "https://*.wikimedia.org", "https://www.googletagmanager.com", "https://www.google-analytics.com", "https://*.google-analytics.com", "https://*.analytics.google.com", "https://*.googletagmanager.com", "https://*.g.doubleclick.net", "https://*.google.com", "https://*.google.com.br"],
      "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      "font-src": ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
    },
  },
}));

// CORS configurado
const corsOrigins = process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'];
app.use(cors({
  origin: corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate Limiting
// Webhooks de gateway têm limite próprio e mais alto: um lote de confirmações
// vindo do mesmo IP do gateway estouraria o limite normal e receberia 429,
// atrasando (ou perdendo) confirmações de pagamento. O limite continua existindo
// porque a rota é pública e cada chamada gera uma revalidação de saída no gateway.
const webhookLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 500,
  message: { error: 'Muitas requisições.' }
});
app.use('/api/webhooks/', webhookLimiter);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: { error: 'Muitas requisições. Tente novamente em 15 minutos.' },
  skip: (req) => req.path.startsWith('/webhooks/') // já coberto pelo webhookLimiter
});
app.use('/api/', limiter);

// Parser JSON
// O limite era de 50 MB porque o painel enviava a imagem inteira em Base64
// dentro do corpo da requisição. Com as imagens no R2, o painel envia apenas a
// URL, e o corpo voltou a ser pequeno. Manter 50 MB deixaria aberta a
// possibilidade de uma requisição enorme consumir a memória do processo.
// Uploads de arquivo não passam por aqui: usam multipart, com limite próprio
// em upload.routes.ts.
//
// `verify` guarda o corpo bruto em `req.rawBody`: o webhook da Clicksign
// precisa dos bytes exatos que ela enviou para conferir o HMAC — o JSON já
// parseado e reserializado por `JSON.stringify` pode ter espaçamento
// diferente do original e quebrar o hash.
app.use(express.json({
  limit: '2mb',
  verify: (req, _res, buf) => {
    (req as Request).rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Serve arquivos estáticos
// A pasta /uploads foi removida: era o armazenamento em disco anterior ao R2.
// O disco do Railway é recriado a cada deploy, então esses arquivos já não
// existiam — as URLs respondiam 404 mesmo com o serviço ativo. Nenhum campo de
// conteúdo aponta mais para lá; restam apenas 4 linhas na tabela `uploads`,
// que é histórico e não é usada para exibir nada.
app.use('/css', express.static(path.join(__dirname, '../public/css')));
app.use('/js', express.static(path.join(__dirname, '../public/js')));
app.use('/images', express.static(path.join(__dirname, '../public/images')));
app.use('/fonts', express.static(path.join(__dirname, '../public/fonts')));
app.use('/admin', express.static(path.join(__dirname, '../public/admin')));
app.use('/cliente', express.static(path.join(__dirname, '../public/cliente')));
// Roteiros (export do Claude Design): o City Tour BH lê as fotos do arquivo oculto .image-slots.state.json
app.use('/roteiros', express.static(path.join(__dirname, '../public/roteiros'), { dotfiles: 'allow' }));
app.use(express.static(path.join(__dirname, '../public')));

// Middleware de logging detalhado para API (após middlewares de parser)
app.use('/api/', requestLoggerMiddleware);

// ===========================================
// ROTAS DO SITE (URLs amigáveis)
// ===========================================

const publicDir = path.join(__dirname, '../public');

/** Mapa: URL amigável → arquivo HTML */
const siteRoutes: Record<string, string> = {
  '/': 'index-10.html',
  '/inicio': 'index-10.html',
  '/biologia-marinha': 'index-11.html',
  '/sobre-nos': 'about.html',
  '/blog': 'blog.html',
  '/contato': 'contact.html',
  '/excursoes': 'portfolio.html'
};

/** Serve uma página do site por path amigável */
function serveSitePage(urlPath: string, res: Response): void {
  const htmlFile = siteRoutes[urlPath];
  if (!htmlFile) {
    res.status(404).json({ error: 'Página não encontrada', message: 'A página solicitada não existe' });
    return;
  }
  const filePath = path.join(publicDir, htmlFile);
  res.sendFile(filePath, (err) => {
    if (err) {
      logger.error(`Erro ao servir ${urlPath}: ${err.message}`);
      res.status(500).json({ error: 'Erro ao carregar página', message: 'Não foi possível carregar a página' });
    }
  });
}

// Rotas amigáveis do site
app.get('/', (_req: Request, res: Response) => serveSitePage('/', res));
app.get('/inicio', (_req: Request, res: Response) => serveSitePage('/inicio', res));
app.get('/biologia-marinha', (_req: Request, res: Response) => serveSitePage('/biologia-marinha', res));
app.get('/sobre-nos', (_req: Request, res: Response) => serveSitePage('/sobre-nos', res));
app.get('/blog', (_req: Request, res: Response) => serveSitePage('/blog', res));
app.get('/contato', (_req: Request, res: Response) => serveSitePage('/contato', res));
app.get('/excursoes', (_req: Request, res: Response) => serveSitePage('/excursoes', res));
app.get('/nossos-roteiros', (_req: Request, res: Response) => res.redirect(301, '/roteiros/'));

// Redirect: URLs antigas (.html) → URLs amigáveis
app.get('/index-10.html', (_req: Request, res: Response) => res.redirect(301, '/inicio'));
app.get('/index-11.html', (_req: Request, res: Response) => res.redirect(301, '/biologia-marinha'));
app.get('/about.html', (_req: Request, res: Response) => res.redirect(301, '/sobre-nos'));
app.get('/blog.html', (_req: Request, res: Response) => res.redirect(301, '/blog'));
app.get('/contact.html', (_req: Request, res: Response) => res.redirect(301, '/contato'));
app.get('/portfolio.html', (_req: Request, res: Response) => res.redirect(301, '/excursoes'));

// Rota de health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    message: 'API Avorar Turismo funcionando!',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Rotas públicas (para site e integrações externas)
app.use('/api/public', publicRoutes);

// Formulário de contato do site. Fica sob /api/public por ser acessível sem
// autenticação, mas em arquivo próprio porque tem limite de envio dedicado —
// é a única rota pública que dispara e-mail.
app.use('/api/public', contatoRoutes);
app.use('/api/documentos', documentosRoutes);

// Webhooks (públicos - gateways de pagamento)
app.use('/api/webhooks', webhookRoutes);

// Rotas de autenticação (admin)
app.use('/api/auth', authRoutes);

// Rotas de autenticação de cliente
app.use('/api/cliente/auth', clienteAuthRoutes);

// Rotas de pedidos de cliente
app.use('/api/cliente/pedidos', pedidoRoutes);

// Rotas admin de pedidos (reusa o mesmo router)
app.use('/api/admin/pedidos', pedidoRoutes);

// Rotas de pagamento de cliente
app.use('/api/cliente/pagamento', pagamentoRoutes);

// Rotas protegidas (admin)
app.use('/api/excursoes', excursaoRoutes);
app.use('/api/excursoes-pedagogicas', excursaoPedagogicaRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/payment-config', paymentConfigRoutes);
app.use('/api/admin/payment', adminPaymentRoutes);
app.use('/api/admin/listas', listaAlunosRoutes);
app.use('/api/admin/listagem-convencional', listagemConvencionalRoutes);
app.use('/api/admin/categorias-excursao', categoriasExcursaoRoutes);
app.use('/api/admin/sincronizacao', sincronizacaoGestaoRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/admin/email', adminEmailRoutes);
app.use('/api/admin/equipe', equipeRoutes);
app.use('/api/admin/autores', autoresRoutes);

// ===========================================
// TRATAMENTO DE ERROS
// ===========================================

// Páginas que permanecem com .html (blog post, excursão individual)
app.get('/blog-single.html', (req: Request, res: Response) => {
  res.sendFile(path.join(publicDir, 'blog-single.html'), (err) => {
    if (err) res.status(404).json({ error: 'Página não encontrada' });
  });
});
app.get('/portfolio-single.html', (req: Request, res: Response) => {
  res.sendFile(path.join(publicDir, 'portfolio-single.html'), (err) => {
    if (err) res.status(404).json({ error: 'Página não encontrada' });
  });
});

// Rota não encontrada
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Rota não encontrada',
    message: 'A rota solicitada não existe nesta API'
  });
});

// Handler de erros global
app.use((err: Error & { status?: number; statusCode?: number } | ApiError, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ApiError) {
    // `details` carrega o campo e a mensagem exatos que a validação Zod
    // recusou (ex.: "creditCardHolderInfo.phone: Telefone inválido"). Sem
    // logar isso aqui, um 400 de "Dados inválidos" não dá pra depurar depois
    // — foi o que aconteceu ao investigar a falha de pagamento com cartão.
    logger.error(`Erro: ${err.message}`, { context: { details: err.details } });
    return res.status(err.statusCode).json({
      error: err.message,
      details: err.details
    });
  }

  logger.error(`Erro: ${err.message}`);

  // Request entity too large (body maior que o limite)
  const isTooLarge = err.status === 413 || err.statusCode === 413 ||
    (typeof err.message === 'string' && err.message.toLowerCase().includes('entity too large'));
  if (isTooLarge) {
    return res.status(413).json({
      error: 'Requisição muito grande',
      message: 'O tamanho do corpo da requisição excede o limite. Tente enviar imagens menores ou use upload separado.'
    });
  }

  // Erro não tratado
  return res.status(500).json({
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Ocorreu um erro inesperado'
  });
});

// ===========================================
// INICIALIZAÇÃO DO SERVIDOR
// ===========================================

async function startServer() {
  try {
    // Testa conexão com o banco de dados
    await prisma.$connect();
    logger.info('✅ Conectado ao banco de dados PostgreSQL');

    // Inicia o servidor
    app.listen(PORT, () => {
      logger.info(`🚀 Servidor rodando em http://localhost:${PORT}`);
      logger.info(`📚 API disponível em http://localhost:${PORT}/api`);
      logger.info(`🔐 Rotas públicas em http://localhost:${PORT}/api/public`);

      // Health check Asaas (não bloqueia o startup, roda em background)
      healthCheckAsaas().then((result) => {
        if (!result.ok) {
          logger.warn(`⚠️ Asaas health check falhou: ${result.error}`);
          logger.warn('⚠️ Pagamentos via Asaas NÃO funcionarão até resolver o problema acima.');
        }
      }).catch((err) => {
        logger.warn(`⚠️ Erro ao executar health check Asaas: ${err instanceof Error ? err.message : err}`);
      });

      // Varredura de PIX vencidos: cancela no gateway cobranças que passaram do
      // prazo, mesmo que o cliente tenha fechado a página.
      iniciarVarreduraPixVencidos();

      // Varredura de assinaturas de contrato vencidas: expira o pedido e libera
      // a vaga quando o cliente não conclui a assinatura a tempo.
      iniciarVarreduraAssinaturasVencidas();

      // Health check Email Brevo API (não bloqueia o startup, roda em background)
      healthCheckEmail().then((result) => {
        if (!result.ok) {
          logger.warn(`⚠️ Email Brevo API health check falhou: ${result.error}`);
          logger.warn('⚠️ E-mails de confirmação NÃO serão enviados até resolver o problema acima.');
        }
      }).catch((err) => {
        logger.warn(`⚠️ Erro ao executar health check Email: ${err instanceof Error ? err.message : err}`);
      });
    });
  } catch (error) {
    logger.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('🛑 Encerrando servidor...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('🛑 Encerrando servidor...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

export default app;
