const http = require('http');

const OBJETIVO = {
  host: 'localhost',
  port: process.argv[2] === 'protegido' ? 3001:3001,  // argumento por línea de comandos
};

let enviadas = 0, exitosas = 0, bloqueadas = 0, errores = 0;

function atacar() {
  const req = http.request(
    { hostname: OBJETIVO.host, port: OBJETIVO.port, path: '/', method: 'GET' },
    (res) => {
      if (res.statusCode === 429) {
        bloqueadas++;
      } else {
        exitosas++;
      }
      res.resume();
    }
  );

  req.on('error', () => errores++);
  req.end();
  enviadas++;

  if (enviadas % 200 === 0) {
    console.log(
      `📊 Enviadas: ${enviadas} | ✅ Exitosas: ${exitosas} | 🚫 Bloqueadas: ${bloqueadas} | ❌ Errores: ${errores}`
    );
  }

  setImmediate(atacar);
}

const modo = process.argv[2] === 'protegido' ? 'CON PROTECCIÓN (puerto 3001)' : 'SIN PROTECCIÓN (puerto 3000)';
console.log(`\n🎯 Atacando servidor ${modo}\n`);

for (let i = 0; i < 50; i++) atacar();