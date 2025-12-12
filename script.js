// -------------------------
//  Helper functions
// -------------------------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function formatMoney(n){
    return n.toLocaleString('es-MX', {style:'currency', currency:'MXN'});
}
function parsePrice(v){
    if(typeof v === 'number') return v;
    if(!v) return 0;
    return parseFloat(String(v).replace(/[\$,]/g,'').trim()) || 0;
}

// -------------------------
//  Elementos
// -------------------------
const cartToggle = $('#cartToggle');
const cartPanel = $('#cartPanel');
const cartItemsContainer = $('#cartItems');
const cartTotalEl = $('#cartTotal');
const cartCountEl = $('#cartCount');
const addButtons = $$('.add-btn');
const navButtons = $$('.nav-btn');
const productCards = $$('.product-card');
const searchInput = $('#search');
const backCartBtn = $('#backCart');
const themeToggle = $('#themeToggle');
const payBtn = $('#payBtn');

// Login elements
const loginBtn = $('#loginBtn');
const loginScreen = $('#login-screen');
const tienda = $('#tienda');
const loginError = $('#loginError');
const togglePass = $('#togglePass');
const passInput = $('#pass');
const rememberMe = $('#rememberMe');
const userInput = $('#user');

// -------------------------
//  Estado (cart + theme) (persistencia)
// -------------------------
let cart = JSON.parse(localStorage.getItem('demo_cart_v2') || '[]');
let theme = localStorage.getItem('demo_theme') || 'dark';

// aplicar tema guardado
if(theme === 'light') document.body.classList.add('light');
else document.body.classList.remove('light');

// -------------------------
//  Open / Close cart
// -------------------------
function openCart(){
    cartPanel.classList.add('open');
    cartPanel.setAttribute('aria-hidden','false');
    cartToggle.setAttribute('aria-expanded','true');
}
function closeCart(){
    cartPanel.classList.remove('open');
    cartPanel.setAttribute('aria-hidden','true');
    cartToggle.setAttribute('aria-expanded','false');
}
cartToggle.addEventListener('click', () => {
    if(cartPanel.classList.contains('open')) closeCart();
    else openCart();
});
backCartBtn && backCartBtn.addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && cartPanel.classList.contains('open')) closeCart();
});

// -------------------------
//  Add to cart
// -------------------------
addButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const name = btn.dataset.name;
        const price = parsePrice(btn.dataset.price);
        const img = btn.dataset.img || btn.closest('.product-card')?.querySelector('img')?.src || '';

        const existing = cart.find(it => it.name === name);
        if(existing){
            existing.qty = (existing.qty || 0) + 1;
        } else {
            cart.push({ name, price, img, qty: 1 });
        }
        saveAndRender();
        openCart(); // abrir carrito al agregar
    });
});

// -------------------------
//  Render cart
// -------------------------
function renderCart(){
    cartItemsContainer.innerHTML = '';
    let subtotal = 0;
    cart.forEach((item, index) => {
        subtotal += item.price * item.qty;
        const itemEl = document.createElement('div');
        itemEl.className = 'cart-item';
        itemEl.innerHTML = `
            <div class="cart-left">
                <img class="cart-img" src="${item.img}" alt="${item.name}">
                <div>
                    <p class="cart-name">${item.name}</p>
                    <p class="cart-price">${formatMoney(item.price)} c/u</p>
                    <div class="qty-box" data-index="${index}">
                        <button class="qty-btn" data-action="minus" data-index="${index}">−</button>
                        <span class="qty-value">${item.qty}</span>
                        <button class="qty-btn" data-action="plus" data-index="${index}">+</button>
                    </div>
                </div>
            </div>
            <div class="cart-right">
                <div class="cart-line-price">${formatMoney(item.price * item.qty)}</div>
                <button class="remove-btn" data-index="${index}">Quitar</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemEl);
    });

    cartTotalEl.textContent = formatMoney(subtotal);
    cartCountEl.textContent = cart.reduce((s,i) => s + (i.qty||0), 0);
    attachCartListeners();
}

// -------------------------
//  Listeners (qty / remove)
// -------------------------
function attachCartListeners(){
    $$('.qty-btn').forEach(btn => {
        btn.onclick = () => {
            const idx = Number(btn.dataset.index);
            const action = btn.dataset.action;
            if(typeof cart[idx] === 'undefined') return;
            if(action === 'minus'){
                if(cart[idx].qty > 1) cart[idx].qty--;
                else cart.splice(idx,1);
            } else if(action === 'plus'){
                cart[idx].qty++;
            }
            saveAndRender();
        };
    });
    $$('.remove-btn').forEach(btn => {
        btn.onclick = () => {
            const idx = Number(btn.dataset.index);
            if(typeof cart[idx] === 'undefined') return;
            cart.splice(idx,1);
            saveAndRender();
        };
    });
}

// -------------------------
//  Save + render helper
// -------------------------
function saveAndRender(){
    localStorage.setItem('demo_cart_v2', JSON.stringify(cart));
    renderCart();
}

// inicial render
renderCart();

// -------------------------
//  Filtrar productos
// -------------------------
navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        navButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        productCards.forEach(card => {
            const cat = card.dataset.category || '';
            if(filter === 'all' || cat === filter) card.classList.remove('hidden');
            else card.classList.add('hidden');
        });
    });
});

// -------------------------
//  Buscador en tiempo real
// -------------------------
searchInput && searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    productCards.forEach(card => {
        const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
        if(!q || title.includes(q)) card.classList.remove('hidden');
        else card.classList.add('hidden');
    });
});

// -------------------------
//  Tema: toggle + persistencia
// -------------------------
themeToggle && themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    const isLight = document.body.classList.contains('light');
    localStorage.setItem('demo_theme', isLight ? 'light' : 'dark');
});

// -------------------------
//  Pay button demo
// -------------------------
payBtn && payBtn.addEventListener('click', () => {
    if(!cart.length){ alert('El carrito está vacío'); return; }
    if(confirm(`Pagar ${formatMoney(cart.reduce((s,i)=> s + i.price*i.qty,0))}? (Demo)`)){
        cart = [];
        saveAndRender();
        closeCart();
        alert('Gracias por tu compra (demo).');
    }
});

// -------------------------
//  Login 
// -------------------------

// Mostrar / Ocultar contraseña
togglePass.addEventListener("click", () => {
    if (passInput.type === "password") {
        passInput.type = "text";
        togglePass.classList.replace("bx-show", "bx-hide");
    } else {
        passInput.type = "password";
        togglePass.classList.replace("bx-hide", "bx-show");
    }
});
// FORZAR LOGIN PARA PRUEBAS (ignora "Recordarme")
loginScreen.style.display = "flex";
tienda.style.display = "none";


// Login al hacer click
loginBtn.addEventListener("click", () => {
    const user = userInput.value.trim();
    const pass = passInput.value.trim();

    if(!user || !pass){
        loginError.textContent = "Ingresa usuario y contraseña";
        return;
    }

    loginError.textContent = "";

    // Guardar sesión si se marcó "Recordarme"
    if(rememberMe.checked){
        localStorage.setItem("sesionActiva", "true");
    }

    // Animación y entrada a la tienda
    loginScreen.style.opacity = "0";
    setTimeout(() => {
        loginScreen.style.display = "none";
        tienda.style.display = "block";
        loginScreen.style.opacity = "1"; // reset opacity
    }, 400);
});
