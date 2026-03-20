// ============================================
// FIS - FERRETERÍA INDUSTRIAL DEL SUR
// SISTEMA CON API INTEGRADA
// ============================================

// ====================
// CONFIGURACIÓN DE LA API
// ====================

const API_CONFIG = {
    // URL base de la API - ¡IMPORTANTE! Cambia esto según tu servidor
    BASE_URL: 'http://localhost:5000/api',
    
    // Métodos para construir URLs completas
    get productos() { 
        return `${this.BASE_URL}/productos`; 
    },
    
    carrito(usuarioId) { 
        return `${this.BASE_URL}/carrito/${usuarioId}`; 
    },
    
    get login() { 
        return `${this.BASE_URL}/auth/login`; 
    },
    
    get register() { 
        return `${this.BASE_URL}/auth/register`; 
    },
    
    get ordenes() { 
        return `${this.BASE_URL}/ordenes`; 
    },
    
    orden(ordenId) {
        return `${this.BASE_URL}/ordenes/${ordenId}`;
    },
    
    // Método para cambiar automáticamente a producción
    autoConfigurar() {
        // Si no estamos en localhost, usar URL de producción
        if (!window.location.hostname.includes('localhost') && 
            !window.location.hostname.includes('127.0.0.1')) {
            this.BASE_URL = 'https://tu-dominio.com/api';
            console.log('🚀 Modo producción activado');
        }
        console.log(`📡 API Configurada: ${this.BASE_URL}`);
    }
};

// Configurar automáticamente según el entorno
API_CONFIG.autoConfigurar();

// ====================
// VARIABLES GLOBALES DEL SISTEMA
// ====================

const Sistema = {
    usuario: JSON.parse(localStorage.getItem('fis-usuario')) || null,
    carrito: [],
    config: {
        nombreTienda: 'Ferretería Industrial del Sur',
        telefono: '+54 9 299 5010054'
    }
};

// ====================
// MÓDULO: UTILIDADES API
// ====================

class ApiService {
    
    static async get(url) {
        try {
            console.log(`📡 GET: ${url}`);
            const response = await fetch(url);
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('❌ Error en GET:', url, error.message);
            throw error;
        }
    }
    
    static async post(url, data) {
        try {
            console.log(`📡 POST: ${url}`, data);
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('❌ Error en POST:', url, error.message);
            throw error;
        }
    }
    
    static async put(url, data) {
        try {
            console.log(`📡 PUT: ${url}`, data);
            const response = await fetch(url, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('❌ Error en PUT:', url, error.message);
            throw error;
        }
    }
    
    static async delete(url) {
        try {
            console.log(`📡 DELETE: ${url}`);
            const response = await fetch(url, { method: 'DELETE' });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
            
            return response;
        } catch (error) {
            console.error('❌ Error en DELETE:', url, error.message);
            throw error;
        }
    }
}

// ====================
// MÓDULO: INICIALIZACIÓN
// ====================

class InicializadorSistema {
    
    static async init() {
        console.log('🔧 Inicializando sistema FIS con API...');
        
        try {
            // 1. Configurar interfaz
            this.configurarInterfaz();
            
            // 2. Configurar eventos
            this.configurarEventos();
            
            // 3. Cargar datos iniciales
            await this.cargarDatosIniciales();
            
            console.log('✅ Sistema FIS inicializado correctamente');
        } catch (error) {
            console.error('❌ Error crítico al inicializar:', error);
            this.mostrarErrorConexion();
        }
    }
    
    static mostrarErrorConexion() {
        const errorHTML = `
            <div class="conexion-error" style="
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                background: #dc3545;
                color: white;
                padding: 15px;
                text-align: center;
                z-index: 10000;
                font-weight: bold;
            ">
                ⚠️ No se pudo conectar con el servidor. Verifica que el backend esté corriendo en ${API_CONFIG.BASE_URL}
            </div>
        `;
        
        document.body.insertAdjacentHTML('afterbegin', errorHTML);
    }
    
    static configurarInterfaz() {
        console.log('🎨 Configurando interfaz...');
        
        // Actualizar estado del usuario
        this.actualizarEstadoUsuario();
        
        // Actualizar carrito
        this.actualizarCarritoUI();
        
        // Configurar botones del carrito
        this.configurarBotonesCarrito();
    }
    
    static configurarEventos() {
        console.log('🔗 Configurando eventos...');
        EventosSistema.configurarTodos();
    }
    
    static async cargarDatosIniciales() {
        try {
            console.log('📥 Cargando datos iniciales desde API...');
            
            // Cargar productos desde API (para verificar conexión)
            await ProductosService.cargarProductos();
            
            // Si hay usuario logueado, cargar su carrito
            if (Sistema.usuario) {
                console.log(`🛒 Cargando carrito para usuario ${Sistema.usuario.id}...`);
                await CarritoService.cargarCarritoUsuario(Sistema.usuario.id);
            }
            
            console.log('✅ Datos iniciales cargados correctamente');
        } catch (error) {
            console.error('❌ Error al cargar datos iniciales:', error);
            throw error;
        }
    }
    
    static configurarBotonesCarrito() {
        console.log('🛒 Configurando botones del carrito...');
        
        const botonesAgregar = document.querySelectorAll('.add-to-cart');
        console.log(`✅ Encontrados ${botonesAgregar.length} botones "Agregar"`);
        
        botonesAgregar.forEach((boton, index) => {
            // Remover eventos anteriores
            const nuevoBoton = boton.cloneNode(true);
            boton.parentNode.replaceChild(nuevoBoton, boton);
            
            // Agregar nuevo evento
            nuevoBoton.addEventListener('click', async function(e) {
                e.preventDefault();
                e.stopPropagation();
                
                console.log(`🛍️ Botón ${index + 1} clickeado: "${this.getAttribute('data-name')}"`);
                
                // Obtener datos del botón
                const id = parseInt(this.getAttribute('data-id'));
                const nombre = this.getAttribute('data-name');
                const precio = parseInt(this.getAttribute('data-price'));
                
                // Validar datos
                if (!id || !nombre || isNaN(precio)) {
                    console.error('❌ Datos incompletos:', { id, nombre, precio });
                    Utiles.mostrarNotificacion('Error: Datos del producto incompletos', 'error');
                    return;
                }
                
                // Validar que haya usuario logueado
                if (!Sistema.usuario) {
                    Utiles.mostrarNotificacion('Debes iniciar sesión para agregar productos', 'warning');
                    Autenticacion.mostrarModalLogin();
                    return;
                }
                
                try {
                    // Agregar al carrito usando API
                    await CarritoService.agregarProducto(id, nombre, precio, this);
                } catch (error) {
                    console.error('❌ Error al agregar producto:', error);
                    Utiles.mostrarNotificacion(`Error: ${error.message}`, 'error');
                }
            });
        });
    }
    
    static actualizarEstadoUsuario() {
        const botonLogin = document.getElementById('login-btn');
        const userIndicator = document.getElementById('user-indicator');
        const userName = document.getElementById('user-name');
        
        if (!botonLogin) return;
        
        if (Sistema.usuario) {
            // Usuario logueado
            botonLogin.innerHTML = Sistema.usuario.tipo === 'admin' 
                ? '<i class="fas fa-user-cog"></i> Admin'
                : '<i class="fas fa-user"></i> Mi Cuenta';
            
            if (userIndicator) {
                userIndicator.style.display = 'flex';
                userIndicator.style.alignItems = 'center';
                userIndicator.style.gap = '10px';
            }
            
            if (userName) {
                userName.textContent = Sistema.usuario.nombre.split(' ')[0]; // Solo primer nombre
            }
            
            if (Sistema.usuario.tipo === 'admin') {
                botonLogin.onclick = () => PanelAdmin.mostrar();
            } else {
                botonLogin.onclick = () => {
                    Utiles.mostrarNotificacion(`Bienvenido ${Sistema.usuario.nombre}`, 'info');
                };
            }
        } else {
            // Usuario no logueado
            botonLogin.innerHTML = '<i class="fas fa-user"></i> Iniciar Sesión';
            if (userIndicator) userIndicator.style.display = 'none';
            botonLogin.onclick = (e) => {
                e.preventDefault();
                Autenticacion.mostrarModalLogin();
            };
        }
    }
    
    static actualizarCarritoUI() {
        const contador = document.querySelector('.cart__count');
        if (contador) {
            const totalItems = Sistema.carrito.reduce((sum, item) => sum + (item.cantidad || 0), 0);
            contador.textContent = totalItems;
            contador.style.display = totalItems > 0 ? 'inline-block' : 'none';
        }
        
        // Actualizar contenido del carrito si está abierto
        if (document.getElementById('cart-sidebar')?.classList.contains('active')) {
            CarritoService.actualizarVista();
        }
    }
}

// ====================
// MÓDULO: SERVICIO DE PRODUCTOS
// ====================

class ProductosService {
    
    static async cargarProductos() {
        try {
            console.log('📦 Cargando productos desde API...');
            const productos = await ApiService.get(API_CONFIG.productos);
            console.log(`✅ ${productos.length} productos cargados desde API`);
            return productos;
        } catch (error) {
            console.error('❌ Error al cargar productos:', error);
            // Si falla, usar productos de respaldo del HTML
            return this.obtenerProductosDelHTML();
        }
    }
    
    static obtenerProductosDelHTML() {
        console.log('📦 Usando productos del HTML como respaldo...');
        const productos = [];
        const botones = document.querySelectorAll('.add-to-cart');
        
        botones.forEach(boton => {
            productos.push({
                id: parseInt(boton.getAttribute('data-id')),
                nombre: boton.getAttribute('data-name'),
                precio: parseInt(boton.getAttribute('data-price'))
            });
        });
        
        console.log(`✅ ${productos.length} productos obtenidos del HTML`);
        return productos;
    }
}

// ====================
// MÓDULO: SERVICIO DEL CARRITO (CON API)
// ====================

class CarritoService {
    
    static async cargarCarritoUsuario(usuarioId) {
        try {
            console.log(`🛒 Cargando carrito para usuario ${usuarioId}...`);
            const carrito = await ApiService.get(API_CONFIG.carrito(usuarioId));
            Sistema.carrito = carrito;
            console.log(`✅ Carrito cargado: ${carrito.length} productos`);
            
            this.actualizarVista();
            InicializadorSistema.actualizarCarritoUI();
            
            return carrito;
        } catch (error) {
            console.error('❌ Error al cargar carrito:', error);
            Sistema.carrito = [];
            throw error;
        }
    }
    
    static async agregarProducto(productoId, nombre, precio, elementoBoton = null) {
        console.log(`➕ Agregando producto ${productoId} al carrito...`);
        
        try {
            // Llamar a la API
            const carritoActualizado = await ApiService.post(
                API_CONFIG.carrito(Sistema.usuario.id),
                { 
                    productoId: productoId, 
                    cantidad: 1,
                    nombre: nombre,
                    precio: precio
                }
            );
            
            // Actualizar carrito local
            Sistema.carrito = carritoActualizado;
            
            // Actualizar interfaz
            this.actualizarVista();
            InicializadorSistema.actualizarCarritoUI();
            
            // Mostrar notificación
            Utiles.mostrarNotificacion(`"${nombre}" agregado al carrito`, 'success');
            
            // Efecto visual en el botón
            if (elementoBoton) {
                const originalHTML = elementoBoton.innerHTML;
                const originalText = elementoBoton.textContent;
                
                elementoBoton.innerHTML = '<i class="fas fa-check"></i> ¡Agregado!';
                elementoBoton.style.backgroundColor = '#28a745';
                elementoBoton.style.color = 'white';
                elementoBoton.disabled = true;
                
                setTimeout(() => {
                    elementoBoton.innerHTML = originalHTML;
                    elementoBoton.textContent = originalText;
                    elementoBoton.style.backgroundColor = '';
                    elementoBoton.style.color = '';
                    elementoBoton.disabled = false;
                }, 1500);
            }
            
            console.log('✅ Producto agregado al carrito');
            return carritoActualizado;
            
        } catch (error) {
            console.error('❌ Error al agregar producto al carrito:', error);
            Utiles.mostrarNotificacion(`Error: ${error.message}`, 'error');
            throw error;
        }
    }
    
    static async actualizarCantidad(productoId, nuevaCantidad) {
        try {
            console.log(`📊 Actualizando cantidad producto ${productoId} a ${nuevaCantidad}...`);
            
            const carritoActualizado = await ApiService.put(
                `${API_CONFIG.carrito(Sistema.usuario.id)}/${productoId}`,
                { cantidad: nuevaCantidad }
            );
            
            Sistema.carrito = carritoActualizado;
            this.actualizarVista();
            InicializadorSistema.actualizarCarritoUI();
            
            console.log(`✅ Cantidad actualizada correctamente`);
            return carritoActualizado;
            
        } catch (error) {
            console.error('❌ Error al actualizar cantidad:', error);
            throw error;
        }
    }
    
    static async eliminarProducto(productoId) {
        try {
            console.log(`🗑️ Eliminando producto ${productoId} del carrito...`);
            
            // Actualizar cantidad a 0 para eliminar
            await this.actualizarCantidad(productoId, 0);
            
            Utiles.mostrarNotificacion('Producto eliminado del carrito', 'info');
            console.log('✅ Producto eliminado del carrito');
            
        } catch (error) {
            console.error('❌ Error al eliminar producto:', error);
            throw error;
        }
    }
    
    static async vaciarCarrito() {
        try {
            console.log(`🔄 Vaciando carrito del usuario ${Sistema.usuario.id}...`);
            
            await ApiService.delete(API_CONFIG.carrito(Sistema.usuario.id));
            
            Sistema.carrito = [];
            this.actualizarVista();
            InicializadorSistema.actualizarCarritoUI();
            
            Utiles.mostrarNotificacion('Carrito vaciado', 'info');
            console.log('✅ Carrito vaciado correctamente');
            
        } catch (error) {
            console.error('❌ Error al vaciar carrito:', error);
            throw error;
        }
    }
    
    static actualizarVista() {
        const cartItems = document.getElementById('cart-items');
        const cartEmpty = document.getElementById('cart-empty');
        const cartCount = document.getElementById('cart-count');
        const cartTotal = document.getElementById('cart-total');
        
        if (!cartItems || !cartEmpty || !cartCount || !cartTotal) {
            console.warn('⚠️ Elementos del carrito no encontrados en el DOM');
            return;
        }
        
        if (Sistema.carrito.length === 0) {
            cartEmpty.style.display = 'flex';
            cartItems.innerHTML = '';
            cartCount.textContent = '0';
            cartTotal.textContent = '$0';
            return;
        }
        
        cartEmpty.style.display = 'none';
        
        // Calcular totales
        const totalItems = Sistema.carrito.reduce((sum, item) => sum + item.cantidad, 0);
        const totalPrecio = Sistema.carrito.reduce((sum, item) => {
            return sum + (item.cantidad * (item.producto?.precio || item.precio || 0));
        }, 0);
        
        cartCount.textContent = totalItems;
        cartTotal.textContent = `$${totalPrecio.toLocaleString('es-CL')}`;
        
        // Generar HTML de los productos
        cartItems.innerHTML = Sistema.carrito.map(item => {
            const producto = item.producto || item;
            const productoId = item.productoId || producto.id;
            const nombre = producto.nombre || 'Producto sin nombre';
            const precio = producto.precio || 0;
            const cantidad = item.cantidad || 1;
            const subtotal = cantidad * precio;
            
            return `
            <div class="cart-item" data-id="${productoId}">
                <div class="cart-item__info">
                    <h4 class="cart-item__name">${nombre}</h4>
                    <p class="cart-item__price">$${precio.toLocaleString('es-CL')} c/u</p>
                </div>
                <div class="cart-item__controls">
                    <button class="cart-item__btn" data-action="decrease" title="Disminuir">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span class="cart-item__quantity">${cantidad}</span>
                    <button class="cart-item__btn" data-action="increase" title="Aumentar">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="cart-item__btn cart-item__btn--remove" data-action="remove" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
                <div class="cart-item__subtotal">$${subtotal.toLocaleString('es-CL')}</div>
            </div>
            `;
        }).join('');
        
        // Agregar eventos a los botones del carrito
        cartItems.querySelectorAll('.cart-item__btn').forEach(boton => {
            boton.addEventListener('click', async function() {
                const itemElement = this.closest('.cart-item');
                const productoId = parseInt(itemElement.dataset.id);
                const action = this.dataset.action;
                
                const item = Sistema.carrito.find(i => 
                    i.productoId === productoId || i.producto?.id === productoId
                );
                
                if (!item) {
                    console.error('❌ Producto no encontrado en el carrito:', productoId);
                    return;
                }
                
                const cantidadActual = item.cantidad || 1;
                
                try {
                    switch(action) {
                        case 'increase':
                            await CarritoService.actualizarCantidad(productoId, cantidadActual + 1);
                            break;
                            
                        case 'decrease':
                            if (cantidadActual > 1) {
                                await CarritoService.actualizarCantidad(productoId, cantidadActual - 1);
                            } else {
                                if (confirm('¿Eliminar este producto del carrito?')) {
                                    await CarritoService.eliminarProducto(productoId);
                                }
                            }
                            break;
                            
                        case 'remove':
                            if (confirm('¿Eliminar este producto del carrito?')) {
                                await CarritoService.eliminarProducto(productoId);
                            }
                            break;
                    }
                } catch (error) {
                    console.error('❌ Error al actualizar el carrito:', error);
                    Utiles.mostrarNotificacion('Error al actualizar el carrito', 'error');
                }
            });
        });
    }
    
    static async finalizarCompra() {
        if (Sistema.carrito.length === 0) {
            Utiles.mostrarNotificacion('El carrito está vacío', 'error');
            return;
        }
        
        if (!Sistema.usuario) {
            Utiles.mostrarNotificacion('Debes iniciar sesión para continuar', 'error');
            Autenticacion.mostrarModalLogin();
            return;
        }
        
        // Confirmar compra
        if (!confirm('¿Confirmar la compra de los productos en el carrito?')) {
            return;
        }
        
        try {
            // Preparar datos de la orden
            const items = Sistema.carrito.map(item => ({
                productoId: item.productoId || item.producto?.id,
                cantidad: item.cantidad,
                precio: item.producto?.precio || item.precio,
                nombre: item.producto?.nombre || 'Producto'
            }));
            
            const total = Sistema.carrito.reduce((sum, item) => {
                return sum + (item.cantidad * (item.producto?.precio || item.precio || 0));
            }, 0);
            
            console.log('📦 Creando orden de compra...', { items, total });
            
            // Crear orden en la API
            const orden = await ApiService.post(API_CONFIG.ordenes, {
                usuarioId: Sistema.usuario.id,
                usuarioNombre: Sistema.usuario.nombre,
                usuarioEmail: Sistema.usuario.email,
                items,
                total,
                metodoPago: 'transferencia'
            });
            
            // Limpiar carrito local
            Sistema.carrito = [];
            this.actualizarVista();
            InicializadorSistema.actualizarCarritoUI();
            
            // Cerrar sidebar del carrito
            const cartSidebar = document.getElementById('cart-sidebar');
            if (cartSidebar) cartSidebar.classList.remove('active');
            
            // Mostrar resumen detallado
            const productosTexto = items.map(item => 
                `• ${item.nombre} x${item.cantidad}: $${(item.cantidad * item.precio).toLocaleString('es-CL')}`
            ).join('\n');
            
            alert(`✅ COMPRA REALIZADA EXITOSAMENTE\n\n📋 RESUMEN DE LA ORDEN #${orden.id}:\n\n${productosTexto}\n\n💰 TOTAL: $${total.toLocaleString('es-CL')}\n\n📧 Se envió un correo de confirmación a: ${Sistema.usuario.email}\n\n¡Gracias por tu compra!`);
            
            Utiles.mostrarNotificacion('¡Compra procesada exitosamente!', 'success');
            
        } catch (error) {
            console.error('❌ Error al finalizar compra:', error);
            Utiles.mostrarNotificacion(`Error al procesar la compra: ${error.message}`, 'error');
        }
    }
}

// ====================
// MÓDULO: AUTENTICACIÓN CON API
// ====================

class Autenticacion {
    
    static mostrarModalLogin() {
        const modal = document.getElementById('login-modal');
        if (modal) {
            modal.style.display = 'flex';
            document.getElementById('login-form').style.display = 'block';
            document.getElementById('register-form').style.display = 'none';
            document.getElementById('modal-title').textContent = 'Iniciar Sesión';
            
            // Enfocar el primer campo
            setTimeout(() => {
                const emailInput = document.getElementById('login-email');
                if (emailInput) emailInput.focus();
            }, 100);
        }
    }
    
    static cerrarModalLogin() {
        const modal = document.getElementById('login-modal');
        if (modal) {
            modal.style.display = 'none';
            // Limpiar formularios
            document.getElementById('login-form').reset();
            document.getElementById('register-form').reset();
        }
    }
    
    static toggleLoginRegister() {
        const loginForm = document.getElementById('login-form');
        const registerForm = document.getElementById('register-form');
        const modalTitle = document.getElementById('modal-title');
        
        if (loginForm.style.display === 'block') {
            loginForm.style.display = 'none';
            registerForm.style.display = 'block';
            modalTitle.textContent = 'Crear Cuenta';
            
            setTimeout(() => {
                const nameInput = document.getElementById('register-name');
                if (nameInput) nameInput.focus();
            }, 100);
        } else {
            loginForm.style.display = 'block';
            registerForm.style.display = 'none';
            modalTitle.textContent = 'Iniciar Sesión';
            
            setTimeout(() => {
                const emailInput = document.getElementById('login-email');
                if (emailInput) emailInput.focus();
            }, 100);
        }
    }
    
    static async login(event) {
        if (event) event.preventDefault();
        
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        
        if (!email || !password) {
            Utiles.mostrarNotificacion('Por favor, completa todos los campos', 'error');
            return false;
        }
        
        // Validar formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Utiles.mostrarNotificacion('Por favor, ingresa un email válido', 'error');
            return false;
        }
        
        try {
            console.log('🔐 Intentando login...', { email });
            
            const usuario = await ApiService.post(API_CONFIG.login, { 
                email, 
                password 
            });
            
            Sistema.usuario = usuario;
            localStorage.setItem('fis-usuario', JSON.stringify(usuario));
            
            // Cargar carrito del usuario
            await CarritoService.cargarCarritoUsuario(usuario.id);
            
            InicializadorSistema.actualizarEstadoUsuario();
            
            Utiles.mostrarNotificacion(`¡Bienvenido ${usuario.nombre}!`, 'success');
            this.cerrarModalLogin();
            
            return true;
        } catch (error) {
            console.error('❌ Error en login:', error);
            Utiles.mostrarNotificacion('Email o contraseña incorrectos', 'error');
            return false;
        }
    }
    
    static async registrar(event) {
        if (event) event.preventDefault();
        
        const nombre = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmar = document.getElementById('register-confirm').value;
        
        // Validaciones
        if (!nombre || !email || !password || !confirmar) {
            Utiles.mostrarNotificacion('Completa todos los campos', 'error');
            return;
        }
        
        if (password !== confirmar) {
            Utiles.mostrarNotificacion('Las contraseñas no coinciden', 'error');
            return;
        }
        
        if (password.length < 6) {
            Utiles.mostrarNotificacion('La contraseña debe tener al menos 6 caracteres', 'error');
            return;
        }
        
        // Validar formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Utiles.mostrarNotificacion('Por favor, ingresa un email válido', 'error');
            return;
        }
        
        try {
            console.log('📝 Registrando nuevo usuario...', { nombre, email });
            
            const usuario = await ApiService.post(API_CONFIG.register, {
                nombre,
                email,
                password
            });
            
            Sistema.usuario = usuario;
            localStorage.setItem('fis-usuario', JSON.stringify(usuario));
            
            Utiles.mostrarNotificacion(`¡Cuenta creada exitosamente, ${nombre}!`, 'success');
            this.toggleLoginRegister(); // Volver a formulario de login
            
            InicializadorSistema.actualizarEstadoUsuario();
            
        } catch (error) {
            console.error('❌ Error al registrar:', error);
            
            if (error.message.includes('400') || error.message.includes('ya existe')) {
                Utiles.mostrarNotificacion('Este email ya está registrado', 'error');
            } else {
                Utiles.mostrarNotificacion('Error al crear la cuenta', 'error');
            }
        }
    }
    
    static logout() {
        if (confirm('¿Estás seguro de cerrar sesión?')) {
            Sistema.usuario = null;
            Sistema.carrito = [];
            localStorage.removeItem('fis-usuario');
            
            InicializadorSistema.actualizarEstadoUsuario();
            CarritoService.actualizarVista();
            InicializadorSistema.actualizarCarritoUI();
            
            PanelAdmin.cerrar();
            
            Utiles.mostrarNotificacion('Sesión cerrada correctamente', 'info');
        }
    }
}

// ====================
// MÓDULO: UTILIDADES
// ====================

class Utiles {
    
    static mostrarNotificacion(mensaje, tipo = 'success') {
        // Eliminar notificaciones anteriores
        const notificacionesAnteriores = document.querySelectorAll('.notificacion');
        notificacionesAnteriores.forEach(notif => notif.remove());
        
        // Crear elemento de notificación
        const notificacion = document.createElement('div');
        notificacion.className = `notificacion notificacion-${tipo}`;
        notificacion.innerHTML = `
            <i class="fas ${this.getIconoTipo(tipo)}"></i>
            <span>${mensaje}</span>
        `;
        
        // Estilos
        Object.assign(notificacion.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            backgroundColor: this.getColorTipo(tipo),
            color: 'white',
            borderRadius: '5px',
            zIndex: '9999',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            transform: 'translateX(150%)',
            transition: 'transform 0.3s ease-in-out',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            maxWidth: '400px',
            minWidth: '300px'
        });
        
        document.body.appendChild(notificacion);
        
        // Mostrar con animación
        setTimeout(() => {
            notificacion.style.transform = 'translateX(0)';
        }, 10);
        
        // Ocultar después de 3 segundos
        setTimeout(() => {
            notificacion.style.transform = 'translateX(150%)';
            setTimeout(() => notificacion.remove(), 300);
        }, 3000);
    }
    
    static getIconoTipo(tipo) {
        const iconos = {
            'success': 'fa-check-circle',
            'error': 'fa-exclamation-circle',
            'warning': 'fa-exclamation-triangle',
            'info': 'fa-info-circle'
        };
        return iconos[tipo] || 'fa-info-circle';
    }
    
    static getColorTipo(tipo) {
        const colores = {
            'success': '#28a745',
            'error': '#dc3545',
            'warning': '#ffc107',
            'info': '#17a2b8'
        };
        return colores[tipo] || '#17a2b8';
    }
    
    static formatearPrecio(precio) {
        return new Intl.NumberFormat('es-CL', {
            style: 'currency',
            currency: 'CLP'
        }).format(precio);
    }
}

// ====================
// MÓDULO: MANEJO DE EVENTOS
// ====================

class EventosSistema {
    
    static configurarTodos() {
        console.log('🔗 Configurando eventos...');
        
        // 1. Eventos del carrito
        this.configurarCarrito();
        
        // 2. Eventos de autenticación
        this.configurarAutenticacion();
        
        // 3. Eventos del panel admin
        this.configurarPanelAdmin();
        
        // 4. Eventos generales
        this.configurarGenerales();
        
        console.log('✅ Todos los eventos configurados');
    }
    
    static configurarCarrito() {
        // Botón del icono del carrito
        const cartIcon = document.getElementById('cart__icon');
        if (cartIcon) {
            cartIcon.addEventListener('click', () => {
                const cartSidebar = document.getElementById('cart-sidebar');
                if (cartSidebar) {
                    cartSidebar.classList.add('active');
                    CarritoService.actualizarVista();
                }
            });
        }
        
        // Botón cerrar carrito
        const closeCartBtn = document.querySelector('.cart__close');
        if (closeCartBtn) {
            closeCartBtn.addEventListener('click', () => {
                const cartSidebar = document.getElementById('cart-sidebar');
                const overlay = document.getElementById('overlay');
                if (cartSidebar) cartSidebar.classList.remove('active');
                if (overlay) overlay.classList.remove('active');
            });
        }
        
        // Botón finalizar compra
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => CarritoService.finalizarCompra());
        }
        
        // Botón vaciar carrito
        const clearCartBtn = document.getElementById('clear-cart-btn');
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', async () => {
                if (!Sistema.usuario) {
                    Utiles.mostrarNotificacion('Debes iniciar sesión', 'error');
                    return;
                }
                
                if (Sistema.carrito.length === 0) {
                    Utiles.mostrarNotificacion('El carrito ya está vacío', 'info');
                    return;
                }
                
                if (confirm('¿Estás seguro de vaciar todo el carrito?')) {
                    try {
                        await CarritoService.vaciarCarrito();
                    } catch (error) {
                        Utiles.mostrarNotificacion('Error al vaciar el carrito', 'error');
                    }
                }
            });
        }
        
        // Overlay para cerrar carrito
        const overlay = document.getElementById('overlay');
        if (overlay) {
            overlay.addEventListener('click', () => {
                const cartSidebar = document.getElementById('cart-sidebar');
                if (cartSidebar) cartSidebar.classList.remove('active');
                overlay.classList.remove('active');
            });
        }
    }
    
    static configurarAutenticacion() {
        // Botón login en navbar
        const loginBtn = document.getElementById('login-btn');
        if (loginBtn) {
            loginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!Sistema.usuario) {
                    Autenticacion.mostrarModalLogin();
                }
            });
        }
        
        // Botón cerrar modal login
        const closeLoginBtn = document.getElementById('close-login');
        if (closeLoginBtn) {
            closeLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                Autenticacion.cerrarModalLogin();
            });
        }
        
        // Formulario login
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => Autenticacion.login(e));
        }
        
        // Formulario registro
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => Autenticacion.registrar(e));
        }
        
        // Toggle entre login y registro
        const goRegister = document.getElementById('go-register');
        const goLogin = document.getElementById('go-login');
        
        if (goRegister) {
            goRegister.addEventListener('click', (e) => {
                e.preventDefault();
                Autenticacion.toggleLoginRegister();
            });
        }
        
        if (goLogin) {
            goLogin.addEventListener('click', (e) => {
                e.preventDefault();
                Autenticacion.toggleLoginRegister();
            });
        }
        
        // Botón logout
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                Autenticacion.logout();
            });
        }
        
        // Cerrar modal con Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const modal = document.getElementById('login-modal');
                if (modal && modal.style.display === 'flex') {
                    Autenticacion.cerrarModalLogin();
                }
            }
        });
    }
    
    static configurarPanelAdmin() {
        // Botones de tabs del admin (si existe el panel)
        const adminTabs = document.querySelectorAll('.admin-tab');
        if (adminTabs.length > 0) {
            adminTabs.forEach(tab => {
                tab.addEventListener('click', function() {
                    const tabId = this.getAttribute('data-tab');
                    PanelAdmin.cambiarTab(tabId);
                });
            });
            
            // Botón cerrar panel admin
            const adminCloseBtn = document.getElementById('admin-close');
            if (adminCloseBtn) {
                adminCloseBtn.addEventListener('click', () => PanelAdmin.cerrar());
            }
            
            // Overlay para cerrar panel admin
            const adminOverlay = document.getElementById('admin-overlay');
            if (adminOverlay) {
                adminOverlay.addEventListener('click', () => PanelAdmin.cerrar());
            }
        }
    }
    
    static configurarGenerales() {
        // Formulario de cotización
        const quoteForm = document.getElementById('quote-form');
        if (quoteForm) {
            quoteForm.addEventListener('submit', this.procesarCotizacion);
        }
        
        // Hamburger menu
        const hamburger = document.getElementById('hamburger');
        if (hamburger) {
            hamburger.addEventListener('click', () => {
                const nav = document.querySelector('.nav');
                if (nav) nav.classList.toggle('active');
                
                // Animación hamburger
                hamburger.classList.toggle('active');
            });
        }
        
        // Cerrar menús al hacer click fuera
        document.addEventListener('click', (e) => {
            const nav = document.querySelector('.nav');
            const hamburger = document.getElementById('hamburger');
            
            if (nav && nav.classList.contains('active') && 
                !nav.contains(e.target) && 
                hamburger && !hamburger.contains(e.target)) {
                nav.classList.remove('active');
                hamburger.classList.remove('active');
            }
        });
    }
    
    static procesarCotizacion(e) {
        e.preventDefault();
        
        const nombre = document.getElementById('name').value.trim();
        const email = document.getElementById('email').value.trim();
        const telefono = document.getElementById('phone').value.trim();
        const producto = document.getElementById('product').value;
        const mensaje = document.getElementById('message').value.trim();
        
        // Validar
        if (!nombre || !email || !telefono || !producto || !mensaje) {
            Utiles.mostrarNotificacion('Completa todos los campos', 'error');
            return;
        }
        
        // Validar email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Utiles.mostrarNotificacion('Por favor, ingresa un email válido', 'error');
            return;
        }
        
        // Enviar por email o guardar localmente
        const cotizacion = {
            id: Date.now(),
            fecha: new Date().toISOString(),
            nombre,
            email,
            telefono,
            producto,
            mensaje,
            estado: 'pendiente'
        };
        
        // Guardar en localStorage como respaldo
        const cotizaciones = JSON.parse(localStorage.getItem('fis-cotizaciones') || '[]');
        cotizaciones.push(cotizacion);
        localStorage.setItem('fis-cotizaciones', JSON.stringify(cotizaciones));
        
        // Aquí podrías hacer una llamada a la API para guardar la cotización
        console.log('📧 Cotización enviada:', cotizacion);
        
        // Limpiar formulario
        e.target.reset();
        
        Utiles.mostrarNotificacion('¡Cotización enviada! Te contactaremos pronto.', 'success');
    }
}

// ====================
// PANEL DE ADMINISTRACIÓN (Simplificado)
// ====================

class PanelAdmin {
    
    static mostrar() {
        if (!Sistema.usuario || Sistema.usuario.tipo !== 'admin') {
            Utiles.mostrarNotificacion('Acceso denegado: No eres administrador', 'error');
            return;
        }
        
        const panel = document.getElementById('admin-panel');
        if (panel) {
            panel.style.display = 'block';
            Utiles.mostrarNotificacion('Panel de administración abierto', 'success');
        }
    }
    
    static cerrar() {
        const panel = document.getElementById('admin-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }
    
    static cambiarTab(tabId) {
        console.log(`🔄 Cambiando a pestaña: ${tabId}`);
        // Implementación básica - puedes expandir esto según necesites
    }
}

// ====================
// INICIALIZACIÓN FINAL
// ====================

// Iniciar todo cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DOM cargado, iniciando sistema FIS con API...');
    console.log('🌍 Entorno detectado:', window.location.hostname);
    console.log('📡 URL de API:', API_CONFIG.BASE_URL);
    
    try {
        InicializadorSistema.init();
    } catch (error) {
        console.error('❌ Error crítico al inicializar:', error);
        
        // Mostrar error al usuario
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: #dc3545;
            color: white;
            padding: 20px;
            text-align: center;
            z-index: 99999;
            font-family: Arial, sans-serif;
        `;
        errorDiv.innerHTML = `
            <h3>⚠️ Error al cargar la aplicación</h3>
            <p>${error.message}</p>
            <p>Por favor, recarga la página o contacta al soporte técnico.</p>
            <button onclick="location.reload()" style="
                background: white;
                color: #dc3545;
                border: none;
                padding: 10px 20px;
                margin-top: 10px;
                cursor: pointer;
                border-radius: 5px;
                font-weight: bold;
            ">Recargar Página</button>
        `;
        
        document.body.appendChild(errorDiv);
    }
});

// Hacer disponibles algunas funciones globalmente para depuración
window.API_CONFIG = API_CONFIG;
window.Sistema = Sistema;
window.CarritoService = CarritoService;
window.Autenticacion = Autenticacion;
window.Utils = Utiles;

console.log('✅ Script.js cargado correctamente');