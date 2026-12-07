const http = require('http');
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

function createServer() {
  return http.createServer((req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    if (req.method === 'GET' && req.url === '/api/escalas') {
      res.writeHead(200);
      return res.end(JSON.stringify({ escalas: escalasMock }));
    }

    if (req.method === 'POST' && req.url === '/api/repertorios') {
      let body = '';
      req.on('data', (chunk) => { body += chunk; });
      req.on('end', () => {
        try {
          const payload = JSON.parse(body || '{}');
          const check = validarRepertorio(payload.itens);
          if (!check.valido) {
            res.writeHead(400);
            return res.end(JSON.stringify({ erro: check.erro }));
          }
          const escala = escalasMock.find((e) => e.id === payload.escalaId) || escalasMock[1];
          const roteiroTexto = formatarRoteiroWhatsApp(escala, payload.itens);
          res.writeHead(201);
          return res.end(JSON.stringify({ status: 'FECHADO', roteiroTexto }));
        } catch {
          res.writeHead(400);
          return res.end(JSON.stringify({ erro: 'JSON inválido na requisição.' }));
        }
      });
      return;
    }

    res.writeHead(404);
    res.end(JSON.stringify({ erro: 'Rota não encontrada' }));
  });
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createServer().listen(port, () => console.log(`Servidor ativo na porta ${port}`));
}

module.exports = { createServer };
