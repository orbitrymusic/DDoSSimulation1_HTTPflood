const http = require('http');
let count = 0;

const server = http.createServer((req, res) => {
  count++;
  console.log(`Petición #${count} | IP: ${req.socket.remoteAddress}`);
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end(`Respuesta OK - Peticion #${count}`);
});

server.listen(3000, () => {
  console.log('=== SERVIDOR SIN PROTECCIÓN corriendo en puerto 3000 ===');
});