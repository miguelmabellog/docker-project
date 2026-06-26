const http = require('http');
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2');
const querystring = require('querystring');

// Configurar la conexión a MySQL usando el nombre del servicio de Docker
const db = mysql.createPool({
    host: 'db', // Docker mapea este nombre directamente a la IP del contenedor de MySQL
    user: 'root',
    password: 'root_password',
    database: 'tienda_db',
    waitForConnections: true,
    connectionLimit: 10
});

const server = http.createServer((req, res) => {
    // RUTA 1: Página principal (Formulario)
    if (req.url === '/' && req.method === 'GET') {
        fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(data);
        });
    } 
    
    // RUTA 2: Guardar los datos del formulario (POST)
    else if (req.url === '/guardar' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            const datos = querystring.parse(body);
            
            const query = `INSERT INTO clientes (nombre, codigo_postal, credito_disponible, fecha_registro, esta_activo, perfil_biografia) VALUES (?, ?, ?, ?, ?, ?)`;
            
            db.execute(query, [
                datos.nombre, 
                datos.codigo_postal, 
                datos.credito_disponible, 
                datos.fecha_registro, 
                datos.esta_activo, 
                datos.perfil_biografia
            ], (err) => {
                if (err) {
                    res.writeHead(500, {'Content-Type': 'text/plain'});
                    return res.end('Error al guardar en la base de datos: ' + err.message);
                }
                // Si todo sale bien, lo redirige de nuevo al formulario para ingresar más datos
                res.writeHead(302, { 'Location': '/' });
                res.end();
            });
        });
    } 
    
    // RUTA 3: ENLACE DIFERENTE PARA MOSTRAR LOS DATOS (/ver-datos)
    else if (req.url === '/ver-datos' && req.method === 'GET') {
        db.query('SELECT * FROM clientes', (err, filas) => {
            if (err) {
                res.writeHead(500, {'Content-Type': 'text/plain'});
                return res.end('Error al consultar la base de datos');
            }
            
            // Construir una respuesta HTML simple para mostrar los datos
            let html = `<html><head><title>Datos</title><style>table{width:100%; border-collapse:collapse;} th,td{border:1px solid #ddd; padding:8px;} th{background-color:#2b7a78; color:white;}</style></head><body>`;
            html += `<h2>Registros en la Base de Datos (${filas.length})</h2>`;
            html += `<a href="/">← Volver al Formulario</a><br><br>`;
            html += `<table><tr><th>ID</th><th>Nombre</th><th>Código Postal</th><th>Crédito</th><th>Fecha Reg.</th><th>Activo</th><th>Biografía</th></tr>`;
            
            filas.forEach(fila => {
                html += `<tr>
                    <td>${fila.id}</td>
                    <td>${fila.nombre}</td>
                    <td>${fila.codigo_postal}</td>
                    <td>$${fila.credito_disponible}</td>
                    <td>${fila.fecha_registro.toISOString().split('T')[0]}</td>
                    <td>${fila.esta_activo ? 'SÍ' : 'NO'}</td>
                    <td>${fila.perfil_biografia || ''}</td>
                </tr>`;
            });
            
            html += `</table></body></html>`;
            res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'});
            res.end(html);
        });
    } 
    
    // Ruta no encontrada
    else {
        res.writeHead(404, {'Content-Type': 'text/plain'});
        res.end('404 Not Found');
    }
});

server.listen(3000, '0.0.0.0', () => {
    console.log('Servidor corriendo en el puerto 3000');
});
