// Sistema de Gestión de Productos con SQL Server
// Equipo de desarrollo:
// - Desarrollador de manejo de errores: [Nombre]
// - Diseñador de operaciones con base de datos: [Nombre]
// - Programador de backend: [Nombre]

class ProductManagerSSMS {
    constructor() {
        this.API_BASE_URL = 'http://localhost:3000/api'; // URL del backend
        this.init();
    }

    // Inicializar el sistema
    async init() {
        await this.setupEventListeners();
        await this.loadCategories();
        await this.loadSuppliers();
        await this.loadProductsToTable();
        await this.updateDashboard();
    }

    // Configurar event listeners para los botones
    setupEventListeners() {
        document.getElementById('insert-btn').addEventListener('click', () => this.insertProduct());
        document.getElementById('update-btn').addEventListener('click', () => this.updateProduct());
        document.getElementById('search-btn').addEventListener('click', () => this.searchProduct());
        document.getElementById('clear-btn').addEventListener('click', () => this.clearForm());
        document.getElementById('load-products-btn').addEventListener('click', () => this.loadProductsToTable());
        document.getElementById('export-btn').addEventListener('click', () => this.exportData());
    }

    // Mostrar alerta al usuario
    showAlert(message, type = 'success') {
        const alertContainer = document.getElementById('alert-container');
        const alertClass = `alert alert-${type}`;
        const icon = type === 'success' ? 'fa-check-circle' : 
                     type === 'danger' ? 'fa-exclamation-triangle' : 'fa-info-circle';
        
        alertContainer.innerHTML = `
            <div class="${alertClass}">
                <i class="fas ${icon}"></i>
                <span>${message}</span>
            </div>
        `;
        
        // Auto-ocultar la alerta después de 5 segundos
        setTimeout(() => {
            alertContainer.innerHTML = '';
        }, 5000);
    }

    // Validar campos del formulario
    validateForm() {
        const id = document.getElementById('product-id').value.trim();
        const name = document.getElementById('product-name').value.trim();
        const quantity = document.getElementById('product-quantity').value.trim();
        const price = document.getElementById('product-price').value.trim();
        const category = document.getElementById('product-category').value;
        const supplier = document.getElementById('product-supplier').value;

        try {
            if (!id) throw new Error('El Identificador Único es obligatorio');
            if (!name) throw new Error('El Nombre del Producto es obligatorio');
            if (!quantity) throw new Error('La Cantidad es obligatoria');
            if (!price) throw new Error('El Precio es obligatorio');
            
            if (id.length > 50) throw new Error('El Identificador Único no puede tener más de 50 caracteres');
            if (name.length > 100) throw new Error('El Nombre no puede tener más de 100 caracteres');
            
            if (isNaN(quantity) || parseInt(quantity) < 0) {
                throw new Error('La Cantidad debe ser un número válido y mayor o igual a 0');
            }
            
            if (isNaN(price) || parseFloat(price) <= 0) {
                throw new Error('El Precio debe ser un número válido y mayor a 0');
            }

            return { 
                IdentificadorUnico: id, 
                Nombre: name, 
                Descripcion: document.getElementById('product-description').value.trim(),
                Cantidad: parseInt(quantity), 
                Precio: parseFloat(price),
                CategoriaID: category ? parseInt(category) : null,
                ProveedorID: supplier ? parseInt(supplier) : null
            };
        } catch (error) {
            this.showAlert(error.message, 'danger');
            return null;
        }
    }

    // Limpiar formulario
    clearForm() {
        document.getElementById('product-id').value = '';
        document.getElementById('product-name').value = '';
        document.getElementById('product-description').value = '';
        document.getElementById('product-quantity').value = '';
        document.getElementById('product-price').value = '';
        document.getElementById('product-category').value = '';
        document.getElementById('product-supplier').value = '';
        this.showAlert('Formulario limpiado correctamente', 'warning');
    }

    // Cargar categorías desde la base de datos
    async loadCategories() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/categorias`);
            if (!response.ok) throw new Error('Error al cargar categorías');
            
            const categorias = await response.json();
            const select = document.getElementById('product-category');
            
            // Mantener la opción por defecto y agregar las categorías
            select.innerHTML = '<option value="">Seleccionar categoría</option>';
            categorias.forEach(cat => {
                const option = document.createElement('option');
                option.value = cat.CategoriaID;
                option.textContent = cat.Nombre;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Error cargando categorías:', error);
            this.showAlert('Error al cargar las categorías', 'danger');
        }
    }

    // Cargar proveedores desde la base de datos
    async loadSuppliers() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/proveedores`);
            if (!response.ok) throw new Error('Error al cargar proveedores');
            
            const proveedores = await response.json();
            const select = document.getElementById('product-supplier');
            
            // Mantener la opción por defecto y agregar los proveedores
            select.innerHTML = '<option value="">Seleccionar proveedor</option>';
            proveedores.forEach(prov => {
                const option = document.createElement('option');
                option.value = prov.ProveedorID;
                option.textContent = prov.Nombre;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Error cargando proveedores:', error);
            this.showAlert('Error al cargar los proveedores', 'danger');
        }
    }

    // Insertar producto
    async insertProduct() {
        try {
            const product = this.validateForm();
            if (!product) return;

            const response = await fetch(`${this.API_BASE_URL}/productos`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(product)
            });

            const result = await response.json();

            if (!response.ok) {
                if (response.status === 409) {
                    throw new Error(`El ID "${product.IdentificadorUnico}" ya existe en la base de datos`);
                }
                throw new Error(result.message || 'Error al insertar producto');
            }

            // Actualizar tabla y dashboard
            await this.loadProductsToTable();
            await this.updateDashboard();
            
            // Limpiar formulario
            this.clearForm();
            
            this.showAlert(`Producto "${product.Nombre}" insertado correctamente en la base de datos`);
        } catch (error) {
            this.showAlert(error.message, 'danger');
        }
    }

    // Actualizar producto
    async updateProduct() {
        try {
            const product = this.validateForm();
            if (!product) return;

            const response = await fetch(`${this.API_BASE_URL}/productos/${product.IdentificadorUnico}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(product)
            });

            const result = await response.json();

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`No se encontró un producto con ID "${product.IdentificadorUnico}"`);
                }
                throw new Error(result.message || 'Error al actualizar producto');
            }

            // Actualizar tabla
            await this.loadProductsToTable();
            await this.updateDashboard();
            
            this.showAlert(`Producto "${product.Nombre}" actualizado correctamente`);
        } catch (error) {
            this.showAlert(error.message, 'danger');
        }
    }

    // Buscar producto
    async searchProduct() {
        try {
            const id = document.getElementById('product-id').value.trim();
            if (!id) {
                throw new Error('Ingrese un Identificador Único para buscar');
            }

            const response = await fetch(`${this.API_BASE_URL}/productos/${id}`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`No se encontró un producto con ID "${id}"`);
                }
                throw new Error('Error al buscar producto');
            }

            const product = await response.json();

            // Llenar formulario con los datos del producto encontrado
            document.getElementById('product-name').value = product.Nombre;
            document.getElementById('product-description').value = product.Descripcion || '';
            document.getElementById('product-quantity').value = product.Cantidad;
            document.getElementById('product-price').value = product.Precio;
            document.getElementById('product-category').value = product.CategoriaID || '';
            document.getElementById('product-supplier').value = product.ProveedorID || '';
            
            this.showAlert(`Producto "${product.Nombre}" encontrado correctamente`);
        } catch (error) {
            this.showAlert(error.message, 'danger');
        }
    }

    // Eliminar producto
    async deleteProduct(id) {
        try {
            if (!confirm(`¿Está seguro de que desea eliminar el producto con ID "${id}"?`)) {
                return;
            }

            const response = await fetch(`${this.API_BASE_URL}/productos/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`No se encontró un producto con ID "${id}"`);
                }
                throw new Error('Error al eliminar producto');
            }

            // Actualizar tabla y dashboard
            await this.loadProductsToTable();
            await this.updateDashboard();
            
            this.showAlert(`Producto eliminado correctamente`);
        } catch (error) {
            this.showAlert(error.message, 'danger');
        }
    }

    // Cargar productos a la tabla
    async loadProductsToTable() {
        const tableBody = document.getElementById('products-table-body');
        
        try {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" class="loading">
                        <div class="loading-spinner"></div>
                        Cargando productos desde la base de datos...
                    </td>
                </tr>
            `;

            const response = await fetch(`${this.API_BASE_URL}/productos`);
            if (!response.ok) throw new Error('Error al cargar productos');
            
            const productos = await response.json();

            if (productos.length === 0) {
                tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No hay productos registrados en la base de datos</td></tr>';
                return;
            }

            tableBody.innerHTML = productos.map(product => `
                <tr>
                    <td><strong>${product.IdentificadorUnico}</strong></td>
                    <td>${product.Nombre}</td>
                    <td>${product.Descripcion || '-'}</td>
                    <td>
                        <span class="badge ${product.Cantidad > 10 ? 'badge-success' : 'badge-warning'}">
                            ${product.Cantidad} unidades
                        </span>
                    </td>
                    <td>$${product.Precio.toFixed(2)}</td>
                    <td>${product.CategoriaNombre || 'Sin categoría'}</td>
                    <td>${product.ProveedorNombre || 'Sin proveedor'}</td>
                    <td>
                        <button class="btn btn-warning" onclick="productManager.editProduct('${product.IdentificadorUnico}')">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-danger" onclick="productManager.deleteProduct('${product.IdentificadorUnico}')">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>
                </tr>
            `).join('');

        } catch (error) {
            console.error('Error cargando productos:', error);
            tableBody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; color: var(--danger-color);">
                        <i class="fas fa-exclamation-triangle"></i> Error al cargar productos: ${error.message}
                    </td>
                </tr>
            `;
            this.showAlert('Error al cargar los productos desde la base de datos', 'danger');
        }
    }

    // Editar producto (cargar datos en formulario)
    async editProduct(id) {
        try {
            const response = await fetch(`${this.API_BASE_URL}/productos/${id}`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error(`No se encontró un producto con ID "${id}"`);
                }
                throw new Error('Error al cargar producto para edición');
            }

            const product = await response.json();

            // Llenar formulario con los datos del producto
            document.getElementById('product-id').value = product.IdentificadorUnico;
            document.getElementById('product-name').value = product.Nombre;
            document.getElementById('product-description').value = product.Descripcion || '';
            document.getElementById('product-quantity').value = product.Cantidad;
            document.getElementById('product-price').value = product.Precio;
            document.getElementById('product-category').value = product.CategoriaID || '';
            document.getElementById('product-supplier').value = product.ProveedorID || '';
            
            this.showAlert(`Producto "${product.Nombre}" cargado para edición`);
        } catch (error) {
            this.showAlert(error.message, 'danger');
        }
    }

    // Actualizar dashboard con estadísticas
    async updateDashboard() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/estadisticas`);
            if (!response.ok) throw new Error('Error al cargar estadísticas');
            
            const stats = await response.json();
            
            document.getElementById('total-products').textContent = stats.totalProductos;
            document.getElementById('total-categories').textContent = stats.totalCategorias;
        } catch (error) {
            console.error('Error actualizando dashboard:', error);
        }
    }

    // Exportar datos
    async exportData() {
        try {
            const response = await fetch(`${this.API_BASE_URL}/productos/export`);
            if (!response.ok) throw new Error('Error al exportar datos');
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.style.display = 'none';
            a.href = url;
            a.download = 'productos_exportados.csv';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            
            this.showAlert('Datos exportados correctamente');
        } catch (error) {
            this.showAlert('Error al exportar los datos: ' + error.message, 'danger');
        }
    }
}

// Inicializar el sistema cuando se carga la página
document.addEventListener('DOMContentLoaded', () => {
    window.productManager = new ProductManagerSSMS();
});