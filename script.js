// Данные букетов
const bouquets = [
    {
        id: 1,
        name: "Розовая нежность",
        description: "Композиция из розовых пионов и роз",
        price: 3500,
        image: "images/bouquet1.jpg"
    },
    {
        id: 2,
        name: "Летнее утро",
        description: "Солнечный букет из подсолнухов и ромашек",
        price: 2800,
        image: "images/bouquet2.jpg"
    },
    {
        id: 3,
        name: "Королевская роскошь",
        description: "Эксклюзивный букет из орхидей и калл",
        price: 5200,
        image: "images/bouquet3.jpg"
    },
    {
        id: 4,
        name: "Невинность",
        description: "Белые лилии и тюльпаны в шляпной коробке",
        price: 4100,
        image: "images/bouquet4.jpg"
    },
    {
        id: 5,
        name: "Весенний бриз",
        description: "Нежные тюльпаны и гиацинты",
        price: 3200,
        image: "images/bouquet5.jpg"
    },
    {
        id: 6,
        name: "Яркие эмоции",
        description: "Контрастный букет из гербер и альстромерий",
        price: 3800,
        image: "images/bouquet6.jpg"
    }
];

// Корзина
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM элементы
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const bouquetsContainer = document.getElementById('bouquetsContainer');
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartBody = document.getElementById('cartBody');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const cartCount = document.querySelector('.cart-count');
const callbackForm = document.getElementById('callbackForm');
const subscribeForm = document.getElementById('subscribeForm');

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    renderBouquets();
    updateCartCount();
    setupEventListeners();
    setupSmoothScroll();
});

// Рендер букетов
function renderBouquets() {
    bouquetsContainer.innerHTML = '';
    
    bouquets.forEach(bouquet => {
        const bouquetCard = document.createElement('div');
        bouquetCard.className = 'bouquet-card';
        bouquetCard.innerHTML = `
            <div class="bouquet-image">
                <img src="${bouquet.image}" 
                     class="bouquet-image"
                   
                     loading="lazy">
            </div>
            <div class="bouquet-info">
                <h3>${bouquet.name}</h3>
                <p class="bouquet-description">${bouquet.description}</p>
                <div class="bouquet-price">
                    <span class="price">${bouquet.price} ₽</span>
                    <button class="add-to-cart" data-id="${bouquet.id}">
                        В корзину
                    </button>
                </div>
            </div>
        `;
        bouquetsContainer.appendChild(bouquetCard);
    });
    
    // Добавляем обработчики на кнопки корзины
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            addToCart(id);
        });
    });
}

// Функции корзины
function addToCart(id) {
    const bouquet = bouquets.find(b => b.id === id);
    
    if (!bouquet) return;
    
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...bouquet,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartCount();
    showNotification(`"${bouquet.name}" добавлен в корзину!`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartCount();
    renderCart();
}

function updateQuantity(id, change) {
    const item = cart.find(item => item.id === id);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(id);
        } else {
            saveCart();
            updateCartCount();
            renderCart();
        }
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function renderCart() {
    if (cart.length === 0) {
        cartBody.innerHTML = '<p class="empty-cart">Корзина пуста</p>';
        cartTotal.textContent = '0 ₽';
        return;
    }
    
    let html = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        html += `
            <div class="cart-item">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p>${item.price} ₽ × ${item.quantity}</p>
                </div>
                <div style="display: flex; align-items: center;">
                    <div class="item-quantity">
                        <button class="quantity-btn minus" data-id="${item.id}">-</button>
                        <span>${item.quantity}</span>
                        <button class="quantity-btn plus" data-id="${item.id}">+</button>
                    </div>
                    <div class="item-price">${itemTotal} ₽</div>
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    cartBody.innerHTML = html;
    cartTotal.textContent = `${total} ₽`;
    
    // Добавляем обработчики для кнопок в корзине
    document.querySelectorAll('.quantity-btn.minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            updateQuantity(id, -1);
        });
    });
    
    document.querySelectorAll('.quantity-btn.plus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.getAttribute('data-id'));
            updateQuantity(id, 1);
        });
    });
    
    document.querySelectorAll('.remove-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.closest('button').getAttribute('data-id'));
            removeFromCart(id);
        });
    });
}

// Уведомления
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--primary-color);
        color: white;
        padding: 15px 25px;
        border-radius: var(--border-radius);
        box-shadow: var(--box-shadow);
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Стили для анимации уведомлений
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Настройка обработчиков событий
function setupEventListeners() {
    // Мобильное меню
    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        menuToggle.innerHTML = navMenu.classList.contains('active') 
            ? '<i class="fas fa-times"></i>' 
            : '<i class="fas fa-bars"></i>';
    });
    
    // Закрытие меню при клике на ссылку
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
        });
    });
    
    // Корзина
    cartBtn.addEventListener('click', (e) => {
        e.preventDefault();
        cartModal.style.display = 'flex';
        renderCart();
    });
    
    closeCart.addEventListener('click', () => {
        cartModal.style.display = 'none';
    });
    
    // Закрытие корзины при клике вне её
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) {
            cartModal.style.display = 'none';
        }
    });
    
    // Оформление заказа
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showNotification('Добавьте товары в корзину!');
            return;
        }
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        showNotification(`Заказ оформлен! Сумма: ${total} ₽. Скоро с вами свяжется менеджер.`);
        
        // Очищаем корзину
        cart = [];
        saveCart();
        updateCartCount();
        renderCart();
        
        // Закрываем корзину
        setTimeout(() => {
            cartModal.style.display = 'none';
        }, 1000);
    });
    
    // Форма обратного звонка
    callbackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('name').value;
        const phone = document.getElementById('phone').value;
        
        // В реальном проекте здесь будет отправка на сервер
        showNotification(`Спасибо, ${name}! Мы перезвоним вам по номеру ${phone} в ближайшее время.`);
        callbackForm.reset();
    });
    
    // Форма подписки
    subscribeForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = subscribeForm.querySelector('input[type="email"]').value;
        
        // В реальном проекте здесь будет отправка на сервер
        showNotification(`Спасибо за подписку! На ${email} отправлено письмо с подтверждением.`);
        subscribeForm.reset();
    });
}

// Плавная прокрутка
function setupSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            if (this.getAttribute('href') === '#') return;
            
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Обновление активной ссылки при прокрутке
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        const headerHeight = document.querySelector('.header').offsetHeight;
        
        if (scrollY >= (sectionTop - headerHeight - 100)) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});