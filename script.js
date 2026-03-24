document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(10, 10, 15, 0.95)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.5)';
        } else {
            navbar.style.background = 'rgba(10, 10, 15, 0.8)';
            navbar.style.boxShadow = 'none';
        }
    });

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerOffset = 80;
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
  
                window.scrollTo({
                     top: offsetPosition,
                     behavior: "smooth"
                });
            }
        });
    });

    // --- CART LOGIC ---
    let cart = [];
    
    const cartBtn = document.querySelector('.cart-btn');
    const cartCountEl = document.querySelector('.cart-count');
    const cartSidebar = document.getElementById('cart-sidebar');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.getElementById('close-cart');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPriceEl = document.getElementById('cart-total-price');
    const addToCartBtns = document.querySelectorAll('.add-to-cart');

    // Open/Close Cart Sidebar
    function openCart() {
        cartSidebar.classList.add('open');
        cartOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevent body scroll
    }

    function closeCart() {
        cartSidebar.classList.remove('open');
        cartOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // Add to cart
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            const name = this.getAttribute('data-name');
            const price = parseFloat(this.getAttribute('data-price'));
            const image = this.getAttribute('data-img');

            const existingItem = cart.find(item => item.id === id);
            
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cart.push({ id, name, price, image, quantity: 1 });
            }

            updateCartUI();
            
            // Minimal pop effect on cart icon
            cartCountEl.style.transform = 'translate(25%, -25%) scale(1.3)';
            setTimeout(() => {
                cartCountEl.style.transform = 'translate(25%, -25%) scale(1)';
            }, 200);

            // Button feedback
            const originalHTML = this.innerHTML;
            this.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>';
            this.style.borderColor = '#10b981';
            
            setTimeout(() => {
                this.innerHTML = originalHTML;
                this.style.borderColor = 'var(--border-color)';
            }, 1000);

            openCart(); // Optionally open cart automatically
        });
    });

    // Update Cart UI
    function updateCartUI() {
        // Update total count
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = totalItems;

        // Render items
        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<div class="empty-cart-msg">Tu carrito está vacío</div>';
            cartTotalPriceEl.textContent = '$0.00';
            return;
        }

        cartItemsContainer.innerHTML = '';
        let totalPrice = 0;

        cart.forEach((item, index) => {
            totalPrice += item.price * item.quantity;
            
            const itemHTML = `
                <div class="cart-item">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-img">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${item.name}</div>
                        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
                        <div class="cart-item-actions">
                            <div class="qty-controls">
                                <button class="qty-btn" onclick="window.updateCartQuantity('${item.id}', -1)">-</button>
                                <span>${item.quantity}</span>
                                <button class="qty-btn" onclick="window.updateCartQuantity('${item.id}', 1)">+</button>
                            </div>
                            <button class="remove-item" onclick="window.removeFromCart('${item.id}')">Eliminar</button>
                        </div>
                    </div>
                </div>
            `;
            cartItemsContainer.insertAdjacentHTML('beforeend', itemHTML);
        });

        cartTotalPriceEl.textContent = '$' + totalPrice.toFixed(2);
    }

    // Global functions for inline onclick handlers
    window.updateCartQuantity = (id, change) => {
        const item = cart.find(i => i.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.id !== id);
            }
            updateCartUI();
        }
    };

    window.removeFromCart = (id) => {
        cart = cart.filter(i => i.id !== id);
        updateCartUI();
    };

    // --- AUTH & DATABASE LOGIC (Removed) ---
    // Using a default anonymous user ID of 1 for purchasing and history
    const ANONYMOUS_USER_ID = 1;

    const modalOverlay = document.getElementById('modal-overlay');
    
    // History Elements
    const btnHistory = document.getElementById('btn-history');
    const historyModal = document.getElementById('history-modal');
    const closeHistoryBtn = document.getElementById('close-history');
    const historyResults = document.getElementById('history-results');

    // Success Modal
    const successModal = document.getElementById('success-modal');
    const closeSuccessBtn = document.getElementById('close-success');

    // Checkout Element
    const checkoutBtn = document.getElementById('checkout-btn');

    // --- Modal Toggles ---
    closeHistoryBtn.addEventListener('click', () => closeModal(historyModal));
    closeSuccessBtn.addEventListener('click', () => closeModal(successModal));
    
    modalOverlay.addEventListener('click', () => {
        closeModal(historyModal);
        closeModal(successModal);
    });

    function openModal(modal) {
        modal.classList.add('active');
        modalOverlay.classList.add('active');
    }
    function closeModal(modal) {
        modal.classList.remove('active');
        modalOverlay.classList.remove('active');
    }

    // --- Checkout Logic ---
    checkoutBtn.addEventListener('click', async () => {
        if (cart.length === 0) {
            alert("Tu carrito está vacío.");
            return;
        }

        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        checkoutBtn.textContent = 'Procesando...';
        checkoutBtn.disabled = true;

        try {
            const res = await fetch('http://localhost:3000/api/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: ANONYMOUS_USER_ID, items: cart, total })
            });
            const data = await res.json();
            
            if (res.ok) {
                cart = [];
                updateCartUI();
                closeCart();
                openModal(successModal);
            } else {
                alert('Error: ' + data.error);
            }
        } catch (err) {
            alert('Error conectando con la base de datos.');
        } finally {
            checkoutBtn.textContent = 'Proceder al Pago';
            checkoutBtn.disabled = false;
        }
    });

    // --- History Logic ---
    btnHistory.addEventListener('click', async () => {
        historyResults.innerHTML = '<p style="text-align:center;">Cargando pedidos...</p>';
        openModal(historyModal);

        try {
            const res = await fetch(`http://localhost:3000/api/history/${ANONYMOUS_USER_ID}`);
            const data = await res.json();
            
            historyResults.innerHTML = '';
            
            if (data.history && data.history.length > 0) {
                data.history.forEach(order => {
                    const dateObj = new Date(order.date);
                    const dateStr = dateObj.toLocaleDateString() + ' ' + dateObj.toLocaleTimeString();
                    
                    let itemsHtml = order.items.map(i => `${i.quantity}x ${i.name}`).join('<br>');
                    
                    historyResults.innerHTML += `
                        <div class="history-card">
                            <div class="history-date">Pedido #${order.id} - ${dateStr}</div>
                            <div class="history-items">${itemsHtml}</div>
                            <div class="history-total">Total: $${order.total.toFixed(2)}</div>
                        </div>
                    `;
                });
            } else {
                historyResults.innerHTML = '<p style="text-align:center; color: var(--text-muted);">Aún no tienes pedidos.</p>';
            }
        } catch (err) {
            historyResults.innerHTML = '<p style="color:var(--accent);">Error obteniendo historial.</p>';
        }
    });
});
