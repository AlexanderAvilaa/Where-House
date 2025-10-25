// server.js - Sistema de Gestión de Productos
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Datos de demostración (para cuando no hay conexión a BD)
const demoData = {
    productos: [
        {
            ProductoID: 1,
            IdentificadorUnico: 'PROD001',
            Nombre: 'Laptop Dell XPS 13',
            Descripcion: 'Laptop ultrafina con procesador Intel i7',
            Cantidad: 15,
            Precio: 1299.99,
            CategoriaID: 1,
            ProveedorID: 1,
            CategoriaNombre: 'Electrónicos',
            ProveedorNombre: 'TecnoSupply',
            FechaCreacion: new Date(),
            Activo: true
        },
        {
            ProductoID: 2,
            IdentificadorUnico: 'PROD002',
            Nombre: 'Smartphone Samsung Galaxy S23',
            Descripcion: 'Teléfono inteligente Android de última generación',
            Cantidad: 25,
            Precio: 799.99,
            CategoriaID: 1,
            ProveedorID: 1,
            CategoriaNombre: 'Electrónicos',
            ProveedorNombre: 'TecnoSupply',
            FechaCreacion: new Date(),
            Activo: true
        },
        {
            ProductoID: 3,
            IdentificadorUnico: 'PROD003',
            Nombre: 'Camisa de Algodón Premium',
            Descripcion: 'Camisa casual 100% algodón',
            Cantidad: 50,
            Precio: 29.99,
            CategoriaID: 2,
            ProveedorID: 2,
            CategoriaNombre: 'Ropa',
            ProveedorNombre: 'ModaTextil',
            FechaCreacion: new Date(),
            Activo: true
        }
    ],
    categorias: [
        { CategoriaID: 1, Nombre: 'Electrónicos', Descripcion: 'Productos electrónicos y dispositivos' },
        { CategoriaID: 2, Nombre: 'Ropa', Descripcion: 'Prendas de vestir y accesorios' },
        { CategoriaID: 3, Nombre: 'Hogar', Descripcion: 'Artículos para el hogar' }
    ],
    proveedores: [
        { ProveedorID: 1, Nombre: 'TecnoSupply', Contacto: 'Juan Pérez', Telefono: '555-0101' },
        { ProveedorID: 2, Nombre: 'ModaTextil', Contacto: 'María García', Telefono: '555-0102' },
        { ProveedorID: 3, Nombre: 'HogarTotal', Contacto: 'Carlos López', Telefono: '555-0103' }
    ],
    nextProductId: 4
};

// ==================== RUTAS DE LA API ====================

// Ruta de verificación de salud
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        database: 'Modo demostración',
        demoMode: true,
        environment: 'development'
    });
});

// Obtener todos los productos
app.get('/api/productos', (req, res) => {
    res.json(demoData.productos);
});

// Obtener producto por ID único
app.get('/api/productos/:id', (req, res) => {
    const productId = req.params.id;
    const producto = demoData.productos.find(p => p.IdentificadorUnico === productId);
    
    if (!producto) {
        return res.status(404).json({ 
            error: 'Producto no encontrado',
            message: `No se encontró un producto con ID "${productId}"`
        });
    }
    
    res.json(producto);
});

// Insertar nuevo producto
app.post('/api/productos', (req, res) => {
    const { IdentificadorUnico, Nombre, Descripcion, Cantidad, Precio, CategoriaID, ProveedorID } = req.body;
    
    // Validaciones básicas
    if (!IdentificadorUnico || !Nombre || Cantidad === undefined || Precio === undefined) {
        return res.status(400).json({ 
            error: 'Datos incompletos',
            message: 'IdentificadorUnico, Nombre, Cantidad y Precio son obligatorios'
        });
    }
    
    // Verificar si el ID único ya existe
    const existingProduct = demoData.productos.find(p => p.IdentificadorUnico === IdentificadorUnico);
    if (existingProduct) {
        return res.status(409).json({ 
            error: 'ID duplicado',
            message: `El ID único "${IdentificadorUnico}" ya existe`
        });
    }
    
    const nuevoProducto = {
        ProductoID: demoData.nextProductId++,
        IdentificadorUnico,
        Nombre,
        Descripcion: Descripcion || '',
        Cantidad: parseInt(Cantidad),
        Precio: parseFloat(Precio),
        CategoriaID: CategoriaID ? parseInt(CategoriaID) : null,
        ProveedorID: ProveedorID ? parseInt(ProveedorID) : null,
        CategoriaNombre: demoData.categorias.find(c => c.CategoriaID === parseInt(CategoriaID))?.Nombre || null,
        ProveedorNombre: demoData.proveedores.find(p => p.ProveedorID === parseInt(ProveedorID))?.Nombre || null,
        FechaCreacion: new Date(),
        Activo: true
    };
    
    demoData.productos.push(nuevoProducto);
    res.status(201).json(nuevoProducto);
});

// Actualizar producto
app.put('/api/productos/:id', (req, res) => {
    const productId = req.params.id;
    const { Nombre, Descripcion, Cantidad, Precio, CategoriaID, ProveedorID } = req.body;
    
    const productoIndex = demoData.productos.findIndex(p => p.IdentificadorUnico === productId);
    if (productoIndex === -1) {
        return res.status(404).json({ 
            error: 'Producto no encontrado',
            message: `No se encontró un producto con ID "${productId}"`
        });
    }
    
    demoData.productos[productoIndex] = {
        ...demoData.productos[productoIndex],
        Nombre,
        Descripcion: Descripcion || '',
        Cantidad: parseInt(Cantidad),
        Precio: parseFloat(Precio),
        CategoriaID: CategoriaID ? parseInt(CategoriaID) : null,
        ProveedorID: ProveedorID ? parseInt(ProveedorID) : null,
        CategoriaNombre: demoData.categorias.find(c => c.CategoriaID === parseInt(CategoriaID))?.Nombre || null,
        ProveedorNombre: demoData.proveedores.find(p => p.ProveedorID === parseInt(ProveedorID))?.Nombre || null
    };
    
    res.json(demoData.productos[productoIndex]);
});

// Eliminar producto
app.delete('/api/productos/:id', (req, res) => {
    const productId = req.params.id;
    const productoIndex = demoData.productos.findIndex(p => p.IdentificadorUnico === productId);
    
    if (productoIndex === -1) {
        return res.status(404).json({ 
            error: 'Producto no encontrado',
            message: `No se encontró un producto con ID "${productId}"`
        });
    }
    
    demoData.productos.splice(productoIndex, 1);
    res.json({ 
        message: 'Producto eliminado correctamente',
        productId: productId
    });
});

// Obtener categorías
app.get('/api/categorias', (req, res) => {
    res.json(demoData.categorias);
});

// Obtener proveedores
app.get('/api/proveedores', (req, res) => {
    res.json(demoData.proveedores);
});

// Obtener estadísticas
app.get('/api/estadisticas', (req, res) => {
    const totalInventario = demoData.productos.reduce((sum, product) => sum + product.Cantidad, 0);
    
    res.json({
        totalProductos: demoData.productos.length,
        totalCategorias: demoData.categorias.length,
        totalInventario: totalInventario,
        demoMode: true
    });
});

// Exportar datos
app.get('/api/productos/export', (req, res) => {
    let csv = 'ID Único,Nombre,Descripción,Cantidad,Precio,Categoría,Proveedor\n';
    demoData.productos.forEach(row => {
        csv += `"${row.IdentificadorUnico}","${row.Nombre}","${row.Descripcion || ''}",${row.Cantidad},${row.Precio},"${row.CategoriaNombre || ''}","${row.ProveedorNombre || ''}"\n`;
    });
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=productos.csv');
    res.send(csv);
});

// Ruta para servir el frontend
app.get('/', (req, res) => {
    res.send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Sistema de Gestión de Productos</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                .container { max-width: 800px; margin: 0 auto; }
                .status { padding: 20px; background: #e8f5e8; border-radius: 5px; }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>🚀 Servidor de Gestión de Productos</h1>
                <div class="status">
                    <h3>✅ Servidor funcionando correctamente</h3>
                    <p><strong>Modo:</strong> Demostración (sin base de datos)</p>
                    <p><strong>URL API:</strong> <code>http://localhost:${PORT}/api</code></p>
                    <p><strong>Endpoints disponibles:</strong></p>
                    <ul>
                        <li>GET /api/productos - Listar productos</li>
                        <li>POST /api/productos - Crear producto</li>
                        <li>PUT /api/productos/:id - Actualizar producto</li>
                        <li>DELETE /api/productos/:id - Eliminar producto</li>
                        <li>GET /api/categorias - Listar categorías</li>
                        <li>GET /api/proveedores - Listar proveedores</li>
                    </ul>
                </div>
            </div>
        </body>
        </html>
    `);
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log('\n🚀 Servidor iniciado correctamente');
    console.log(`📍 Puerto: ${PORT}`);
    console.log(`🌐 URL: http://localhost:${PORT}`);
    console.log(`📊 Modo: Demostración (datos en memoria)`);
    console.log(`\n💡 Usa Ctrl+C para detener el servidor\n`);
});