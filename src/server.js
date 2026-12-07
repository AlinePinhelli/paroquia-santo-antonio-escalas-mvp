const http = require('http');
const fs = require('fs');
const path = require('path');
const { validarRepertorio, formatarRoteiroWhatsApp } = require('./services/repertorioService');

const escalasMock = [
  {
    id: 1,
    dataTexto: 'Dom, 14/12 • 09h00',
    tempoLiturgico: '3º Domingo do Advento',
    ministerio: 'Vozes de Antônio',
    status: 'FECHADO'
  },
  {
    id: 2,
    dataTexto: 'Dom, 14/12 • 19h00',
    tempoLiturgico: '3º Domingo do Advento',
    ministerio: 'Jovem Cristo Rei',
    status: 'PENDENTE'
  }
];

const FRONTEND_DIR = path.join(__dirname, '..', 'frontend');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function serveFrontend(req, res) {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const filePath = path.normalize(path.join(FRONTEND_DIR, urlPath));
  if (!filePath.startsWith(FRONTEND_DIR) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    return sendJson(res, 404, { erro: 'Rota não encontrada' });
  }
  const ext = path.extname(filePath);
  const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml'
  };
  res.writeHead(200, { 'Content-Type': types[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'GET' && (req.url === '/health' || req.url === '/api/health')) {
      return sendJson(res, 200, {
        status: 'ok',
        servico: 'paroquia-santo-antonio-escalas-mvp',
        timestamp: new Date().toISOString()
      });
    }

    if (req.method === 'GET' && req.url === '/api/escalas') {
      return sendJson(res, 200, { escalas: escalasMock });
    }

    if (req.method === 'POST' && req.url === '/api/repertorios') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body || '{}');
          const check = validarRepertorio(payload.itens);
          if (!check.valido) {
            return sendJson(res, 400, { erro: check.erro });
          }
          const escala = escalasMock.find((e) => e.id === payload.escalaId) || escalasMock[1];
          const roteiroTexto = formatarRoteiroWhatsApp(escala, payload.itens);
          return sendJson(res, 201, { status: 'FECHADO', roteiroTexto });
        } catch {
          return sendJson(res, 400, { erro: 'JSON inválido na requisição.' });
        }
      });
      return;
    }

    if (req.method === 'GET' && (req.url === '/' || req.url.startsWith('/index.html') || req.url.startsWith('/assets'))) {
      return serveFrontend(req, res);
    }

    if (req.method === 'GET' && !req.url.startsWith('/api/')) {
      return serveFrontend(req, res);
    }

    return sendJson(res, 404, { erro: 'Rota não encontrada' });
  });
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, () => console.log(`Servidor ativo na porta ${port}`));
}

module.exports = { createServer };
