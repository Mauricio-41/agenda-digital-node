// 1. Importamos los módulos nativos de Node.js
const http = require('http');

// 2. Definimos el puerto
const port = 3000;

// Arreglo en memoria (añadimos un par de ejemplos para probar las búsquedas y eliminaciones)
let contactos = [
    { 
        nombre: "Mauricio Paltán", 
        telefono: "0999999999", 
        correo: "mauricio@ejemplo.com",
        fecha: "2026-07-15",
        hora: "14:30",
        detalle: "Consulta médica de control general."
    },
    { 
        nombre: "María Luz", 
        telefono: "0988888888", 
        correo: "maria@ejemplo.com",
        fecha: "2026-08-20",
        hora: "10:00",
        detalle: "Reunión de trabajo urgente."
    }
];

// 3. Creamos el servidor web básico
const server = http.createServer((req, res) => {
    const urlObj = new URL(req.url, `http://${req.headers.host}`);
    const pathname = urlObj.pathname;

    // ==========================================
    // CASO A: GUARDAR O ACTUALIZAR CONTACTO (POST)
    // ==========================================
    if (req.method === 'POST' && pathname === '/guardar') {
        let cuerpo = '';
        req.on('data', chunk => { cuerpo += chunk.toString(); });
        req.on('end', () => {
            const params = new URLSearchParams(cuerpo);
            const indexEditar = params.get('indexEditar'); // Identifica si es edición o nuevo

            const contactoData = {
                nombre: params.get('nombre'),
                telefono: params.get('telefono'),
                correo: params.get('correo'),
                fecha: params.get('fecha'),
                hora: params.get('hora'),
                detalle: params.get('detalle')
            };

            if (indexEditar !== null && indexEditar !== '') {
                // Si existe un índice, actualizamos el contacto existente
                contactos[parseInt(indexEditar)] = contactoData;
            } else {
                // Si no, es un contacto nuevo
                contactos.push(contactoData);
            }

            res.writeHead(303, { 'Location': '/' });
            res.end();
        });
    } 
    // ==========================================
    // CASO B: ELIMINAR CONTACTO (GET por simplicidad en enlaces)
    // ==========================================
    else if (req.method === 'GET' && pathname === '/eliminar') {
        const index = urlObj.searchParams.get('index');
        if (index !== null) {
            contactos.splice(parseInt(index), 1); // Remueve el elemento del arreglo
        }
        res.writeHead(303, { 'Location': '/' });
        res.end();
    }
    // ==========================================
    // CASO C: RENDERIZAR LA PÁGINA (GET PRINCIPAL)
    // ==========================================
    else if (req.method === 'GET' && pathname === '/') {
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');

        // Control de Búsqueda y Edición vía URL Query Params
        const busqueda = urlObj.searchParams.get('buscar') || '';
        const indexEditar = urlObj.searchParams.get('editar');
        
        let contactoAEditar = null;
        if (indexEditar !== null) {
            contactoAEditar = contactos[parseInt(indexEditar)];
        }

        let htmlContenido = `
        <!DOCTYPE html>
        <html lang="es">
        <head>
            <meta charset="UTF-8">
            <title>Mi Agenda Digital 📑</title>
            <style>
                body { font-family: Arial, sans-serif; background-color: #f4f7f6; margin: 30px; color: #333; }
                .contenedor { max-width: 600px; background: white; padding: 20px; border-radius: 8px; box-shadow: 0px 0px 10px rgba(0,0,0,0.1); margin: 0 auto; }
                h1 { color: #2c3e50; text-align: center; }
                .campo { margin-bottom: 15px; }
                label { display: block; font-weight: bold; margin-bottom: 5px; }
                input, textarea { width: 95%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; font-family: Arial, sans-serif; }
                textarea { resize: vertical; min-height: 60px; }
                
                /* Botones */
                button, .btn { display: inline-block; padding: 10px; border: none; border-radius: 4px; cursor: pointer; font-size: 14px; text-align: center; text-decoration: none; box-sizing: border-box; }
                .btn-primary { width: 100%; background-color: ${contactoAEditar ? '#d35400' : '#27ae60'}; color: white; font-size: 16px; margin-top: 10px; }
                .btn-primary:hover { background-color: ${contactoAEditar ? '#b33921' : '#219653'}; }
                
                .acciones-tarjeta { margin-top: 12px; display: flex; gap: 10px; }
                .btn-editar { background-color: #f39c12; color: white; flex: 1; }
                .btn-editar:hover { background-color: #e67e22; }
                .btn-eliminar { background-color: #e74c3c; color: white; flex: 1; }
                .btn-eliminar:hover { background-color: #c0392b; }
                
                .btn-cancelar { background-color: #7f8c8d; color: white; width: 100%; margin-top: 5px; }
                
                /* Buscador */
                .seccion-buscar { background: #f8f9fa; padding: 12px; border-radius: 6px; margin-bottom: 20px; border: 1px solid #e2e8f0; display: flex; gap: 8px; }
                .seccion-buscar input { flex: 4; }
                .seccion-buscar .btn-buscar { background-color: #34495e; color: white; flex: 1; }

                .tarjeta { background: #ecf0f1; padding: 15px; margin-top: 15px; border-radius: 6px; border-left: 5px solid #3498db; }
                .tarjeta p { margin: 4px 0; }
                .input-telefono:invalid { border: 2px solid #e74c3c; background-color: #fce4d6; color: #c0392b; }
            </style>
        </head>
        <body>
            <div class="contenedor">
                <h1>📑 Agenda Digital</h1>
                
                <form action="/guardar" method="POST">
                    <input type="hidden" name="indexEditar" value="${indexEditar !== null ? indexEditar : ''}">

                    <h3>${contactoAEditar ? '✏️ Editar Cita / Contacto' : '➕ Agregar Cita / Contacto'}</h3>

                    <div class="campo">
                        <label>Nombre:</label>
                        <input type="text" name="nombre" required value="${contactoAEditar ? contactoAEditar.nombre : ''}" placeholder="Ej. Juan Pérez">
                    </div>

                    <div class="campo">
                        <label>Teléfono:</label>
                        <input type="text" name="telefono" required pattern="[0-9]{1,15}" value="${contactoAEditar ? contactoAEditar.telefono : ''}" placeholder="Ej. 0987654321" class="input-telefono">
                    </div>

                    <div class="campo">
                        <label>Correo Electrónico:</label>
                        <input type="email" name="correo" required value="${contactoAEditar ? contactoAEditar.correo : ''}" placeholder="Ej. juan@correo.com">
                    </div>

                    <div class="campo">
                        <label>Fecha de Cita:</label>
                        <input type="date" name="fecha" required value="${contactoAEditar ? contactoAEditar.fecha : ''}">
                    </div>

                    <div class="campo">
                        <label>Hora:</label>
                        <input type="time" name="hora" required value="${contactoAEditar ? contactoAEditar.hora : ''}">
                    </div>

                    <div class="campo">
                        <label>Detalle de la Cita:</label>
                        <textarea name="detalle" required placeholder="Ej. Revisión trimestral...">${contactoAEditar ? contactoAEditar.detalle : ''}</textarea>
                    </div>

                    <button type="submit" class="btn btn-primary">${contactoAEditar ? 'Actualizar Cambios' : 'Guardar Contacto'}</button>
                    ${contactoAEditar ? '<a href="/" class="btn btn-cancelar">Cancelar Edición</a>' : ''}
                </form>

                <hr style="margin: 30px 0; border: 0; border-top: 1px solid #ccc;">

                <h2>Lista de Contactos</h2>

                <form action="/" method="GET" class="seccion-buscar">
                    <input type="text" name="buscar" value="${busqueda}" placeholder="🔍 Buscar por nombre...">
                    <button type="submit" class="btn btn-buscar">Buscar</button>
                    ${busqueda ? '<a href="/" class="btn" style="background:#7f8c8d; color:white; padding:8px;">Limpiar</a>' : ''}
                </form>

                <div id="lista-contactos">
        `;

        // Iteramos los contactos aplicando filtro de búsqueda si existe
        contactos.forEach((contacto, index) => {
            // Filtrado lógico por nombre
            if (busqueda && !contacto.nombre.toLowerCase().includes(busqueda.toLowerCase())) {
                return; // Se salta este contacto si no coincide con la búsqueda
            }

            htmlContenido += `
                <div class="tarjeta">
                    <p><strong>👤 Nombre:</strong> ${contacto.nombre}</p>
                    <p><strong>📞 Teléfono:</strong> ${contacto.telefono}</p>
                    <p><strong>✉️ Correo:</strong> ${contacto.correo}</p>
                    <p><strong>📅 Fecha de Cita:</strong> ${contacto.fecha || 'No asignada'}</p>
                    <p><strong>🕒 Hora:</strong> ${contacto.hora || 'No asignada'}</p>
                    <p><strong>📝 Detalle:</strong> ${contacto.detalle || 'Sin detalles'}</p>
                    
                    <div class="acciones-tarjeta">
                        <a href="/?editar=${index}" class="btn btn-editar">✏️ Editar</a>
                        <a href="/eliminar?index=${index}" class="btn btn-eliminar" onclick="return confirm('¿Seguro que deseas eliminar este contacto?')">❌ Eliminar</a>
                    </div>
                </div>
            `;
        });

        htmlContenido += `
                </div>
            </div>
        </body>
        </html>
        `;

        res.end(htmlContenido);
    } else {
        res.statusCode = 404;
        res.end('Ruta no encontrada');
    }
});

// 4. Activamos el servidor
server.listen(port, () => {
    console.log(`Servidor ejecutándose con éxito en http://localhost:${port}/`);
});