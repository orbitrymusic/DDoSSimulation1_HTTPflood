const http = require('http');

// --- Configuración del Rate Limiter ---
const LIMITE_PETICIONES = 20;   // máximo de peticiones permitidas...
const VENTANA_MS = 10000;        // ...en esta ventana de tiempo (10 segundos)

const registroIPs = new Map();   // almacena conteo por IP

function rateLimiter(ip) {
  const ahora = Date.now();
  
  if (!registroIPs.has(ip)) {
    registroIPs.set(ip, { count: 1, inicio: ahora });
    return { bloqueado: false, restantes: LIMITE_PETICIONES - 1 };
  }

  const datos = registroIPs.get(ip);

  // Si la ventana de tiempo ya expiró, se reinicia el contador
  if (ahora - datos.inicio > VENTANA_MS) {
    registroIPs.set(ip, { count: 1, inicio: ahora });
    return { bloqueado: false, restantes: LIMITE_PETICIONES - 1 };
  }

  // Dentro de la ventana: incrementar contador
  datos.count++;

  if (datos.count > LIMITE_PETICIONES) {
    return { bloqueado: true, restantes: 0 };
  }

  return { bloqueado: false, restantes: LIMITE_PETICIONES - datos.count };
}

// Limpieza periódica del Map para no acumular IPs viejas
setInterval(() => {
  const ahora = Date.now();
  for (const [ip, datos] of registroIPs.entries()) {
    if (ahora - datos.inicio > VENTANA_MS * 2) {
      registroIPs.delete(ip);
    }
  }
}, 30000);

// --- Servidor ---
let countOk = 0;
let countBloqueadas = 0;

const server = http.createServer((req, res) => {
  const ip = req.socket.remoteAddress;
  const { bloqueado, restantes } = rateLimiter(ip);

  if (bloqueado) {
    countBloqueadas++;
    console.log(`🚫 BLOQUEADA  | IP: ${ip} | Total bloqueadas: ${countBloqueadas}`);
    res.writeHead(429, {
      'Content-Type': 'text/plain',
      'Retry-After': '10'
    });
    res.end('429 Too Many Requests - Rate limit excedido');
    return;
  }

  countOk++;
  console.log(`✅ OK #${countOk} | IP: ${ip} | Restantes en ventana: ${restantes}`);
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end(`Respuesta OK - Petición #${countOk}`);
});

server.listen(3001, () => {
  console.log('=== SERVIDOR CON RATE LIMITING corriendo en puerto 3001 ===');
  console.log(`Límite: ${LIMITE_PETICIONES} peticiones cada ${VENTANA_MS / 1000} segundos por IP\n`);
});