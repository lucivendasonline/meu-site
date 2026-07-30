document.addEventListener('DOMContentLoaded',()=>{
    // ano no rodapé
    const yearEl=document.getElementById('year');
    if(yearEl) yearEl.textContent=new Date().getFullYear();

    // toggle nav mobile
    const toggle=document.querySelector('.nav-toggle');
    const navList=document.querySelector('.nav-list');
    if(toggle && navList){
        toggle.addEventListener('click',()=>{
            const shown=navList.style.display==='flex';
            navList.style.display=shown? 'none' : 'flex';
            navList.style.flexDirection= 'column';
        });
    }

    // form simples (apenas demonstração)
    const form=document.getElementById('contactForm');
    if(form){
        form.addEventListener('submit',(e)=>{
            e.preventDefault();
            alert('Obrigado! Sua mensagem foi recebida (simulação).');
            form.reset();
        });
    }

    // --- Estoque e compra ---
    const PRODUCT_LIST_KEY = 'products_catalog_v1';
    const CART_KEY = 'shop_cart_v1';
    const SITE_TEXTS_KEY = 'site_texts_v1';
    const ORDERS_KEY = 'orders_history_v1';
    const CUSTOMER_KEY = 'shop_customer_id_v1';
    let storeNameInput = null;
    let homeTitleInput = null;
    let productsLabelInput = null;
    let cosmeticsLabelInput = null;
    let perfumesLabelInput = null;
    let aboutLabelInput = null;
    let products = loadProducts();
    const observer = new IntersectionObserver((entries)=>{
        entries.forEach(entry=>{
            if(entry.isIntersecting){
                entry.target.classList.add('in-view');
            }
        });
    },{threshold:0.18});

    function loadProducts(){
        try{
            const raw = localStorage.getItem(PRODUCT_LIST_KEY);
            if(raw){
                const parsed = JSON.parse(raw);
                if(Array.isArray(parsed) && parsed.length){
                    return parsed.map(product => normalizeProductData(product));
                }
            }
        }catch(e){ }

        const fallbackProducts = [
            {
                id: 'p_default_1',
                title: 'Gloss Labial',
                description: 'Gloss de alta cobertura com acabamento brilhante e hidratação.',
                price: 39.90,
                stock: 12,
                image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80',
                images: ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=80'],
                category: 'cosmetico'
            },
            {
                id: 'p_default_2',
                title: 'Base Matte',
                description: 'Base leve e sofisticada para acabamento impecável o dia todo.',
                price: 59.90,
                stock: 8,
                image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
                images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80'],
                category: 'cosmetico'
            },
            {
                id: 'p_default_3',
                title: 'Eau de Parfum',
                description: 'Perfume elegante e marcante para quem gosta de presença.',
                price: 129.90,
                stock: 6,
                image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
                images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80'],
                category: 'perfume'
            }
        ];
        saveProducts(fallbackProducts);
        return fallbackProducts;
    }

    function saveProducts(list){
        localStorage.setItem(PRODUCT_LIST_KEY, JSON.stringify(list));
    }

    function loadSiteTexts(){
        try{
            const raw = localStorage.getItem(SITE_TEXTS_KEY);
            return raw ? JSON.parse(raw) : {};
        }catch(e){ return {}; }
    }

    function saveSiteTexts(texts){
        localStorage.setItem(SITE_TEXTS_KEY, JSON.stringify(texts));
    }

    function applySiteTexts(){
        const texts = loadSiteTexts();
        const storeName = texts.storeName || 'Luci Cosméticos';
        const homeTitle = texts.homeTitle || 'Luci Cosméticos';
        const productsLabel = texts.productsLabel || 'Produtos';
        const cosmeticsLabel = texts.cosmeticsLabel || 'Cosméticos';
        const perfumesLabel = texts.perfumesLabel || 'Perfumes';
        const aboutLabel = texts.aboutLabel || 'Sobre';

        document.title = storeName;
        document.querySelector('.logo') && (document.querySelector('.logo').textContent = storeName);
        document.querySelector('.brand') && (document.querySelector('.brand').textContent = storeName);

        const footerParagraph = document.querySelector('.site-footer p');
        if(footerParagraph){
            footerParagraph.innerHTML = `© <span id="year">${new Date().getFullYear()}</span> ${storeName} — Todos os direitos reservados`;
        }

        const homeTitleEl = document.querySelector('.hero h2');
        if(homeTitleEl){
            homeTitleEl.innerHTML = `Bem-vindo ao <span class="brand">${homeTitle}</span>`;
        }

        document.querySelectorAll('.nav-list a').forEach(link=>{
            const href = link.getAttribute('href');
            if(href === '#produtos') link.textContent = productsLabel;
            if(href === '#cosmeticos') link.textContent = cosmeticsLabel;
            if(href === '#perfumaria') link.textContent = perfumesLabel;
            if(href === '#sobre') link.textContent = aboutLabel;
        });
    }

    function populateTextEditInputs(){
        const texts = loadSiteTexts();
        if(storeNameInput) storeNameInput.value = texts.storeName || 'Luci Cosméticos';
        if(homeTitleInput) homeTitleInput.value = texts.homeTitle || 'Luci Cosméticos';
        if(productsLabelInput) productsLabelInput.value = texts.productsLabel || 'Produtos';
        if(cosmeticsLabelInput) cosmeticsLabelInput.value = texts.cosmeticsLabel || 'Cosméticos';
        if(perfumesLabelInput) perfumesLabelInput.value = texts.perfumesLabel || 'Perfumes';
        if(aboutLabelInput) aboutLabelInput.value = texts.aboutLabel || 'Sobre';
    }

    function normalizeProductData(product){
        const rawImages = Array.isArray(product?.images) ? product.images : [];
        const imageList = rawImages
            .map(value => String(value || '').trim())
            .filter(Boolean)
            .slice(0, 3);

        const fallbackImage = typeof product?.image === 'string' ? product.image.trim() : '';
        const images = imageList.length ? imageList : (fallbackImage ? [fallbackImage] : []);
        const primaryImage = images[0] || 'https://via.placeholder.com/300x200.png?text=Produto';

        return {
            ...product,
            image: primaryImage,
            images,
            category: product?.category || 'cosmetico'
        };
    }

    function getProductImages(product){
        const normalized = normalizeProductData(product || {});
        return normalized.images?.length ? normalized.images : [normalized.image];
    }

    function getProductPrimaryImage(product){
        return getProductImages(product)[0] || 'https://via.placeholder.com/300x200.png?text=Produto';
    }

    function getProductById(id){
        return products.find(product => product.id === id) || null;
    }

    function updateProductInList(id, updates){
        const index = products.findIndex(product => product.id === id);
        if(index === -1) return;
        products[index] = {...products[index], ...updates};
        saveProducts(products);
        renderProducts();
    }

    function addNewProduct({id,title,description,price,stock,image,images,category='cosmetico'}){
        const productImages = (Array.isArray(images) ? images : []).map(value => String(value || '').trim()).filter(Boolean).slice(0, 3);
        const primaryImage = productImages[0] || image || 'https://via.placeholder.com/300x200.png?text=Novo+Produto';
        const product = normalizeProductData({id,title,description,price,stock,image:primaryImage,images:productImages,category});
        products.push(product);
        saveProducts(products);
        renderProducts();
    }

    function removeProduct(id){
        const productIndex = products.findIndex(product => product.id === id);
        if(productIndex === -1) return false;
        products.splice(productIndex, 1);
        saveProducts(products);
        renderProducts();
        return true;
    }

    function setProductStock(id, qty){
        const product = getProductById(id);
        if(!product) return;
        product.stock = Math.max(0, qty);
        saveProducts(products);
        renderProducts();
    }

    function initializeProductCard(card){
        const id = card.dataset.productId;
        if(!id) return;
        const product = getProductById(id);
        if(!product) return;

        const stockEl = card.querySelector('.stock-count');
        const titleEl = card.querySelector('h4');
        const descEl = card.querySelector('p');
        const priceEl = card.querySelector('.price');
        const imgEl = card.querySelector('img');
        const btn = card.querySelector('.buy-btn');

        if(titleEl) titleEl.textContent = product.title;
        if(descEl) descEl.textContent = product.description;
        if(priceEl){
            priceEl.textContent = `R$ ${product.price.toFixed(2)}`;
            card.dataset.price = product.price.toFixed(2);
        }
        if(imgEl){
            const primaryImage = getProductPrimaryImage(product);
            imgEl.src = primaryImage;
            imgEl.alt = product.title;
        }
        if(stockEl){
            stockEl.textContent = String(product.stock);
            stockEl.dataset.initial = String(product.stock);
        }
        if(btn){
            btn.disabled = product.stock <= 0;
            btn.textContent = product.stock <= 0 ? 'Esgotado' : 'Comprar';
            btn.addEventListener('click',()=>{
                const currentStock = getProductById(id)?.stock || 0;
                if(currentStock <= 0){
                    btn.disabled = true; btn.textContent='Esgotado'; return;
                }
                const price = parseFloat(card.dataset.price || '0');
                const title = titleEl?.textContent || 'Produto';
                addToCart({id,title,price});
                renderCart();
            });
        }
    }

    function renderProducts(){
        const grid = document.getElementById('productsGrid');
        const cosmeticosGrid = document.querySelector('.grid-cosmeticos');
        const perfumesGrid = document.querySelector('.grid-perfumes');

        if(grid) grid.innerHTML = '';
        if(cosmeticosGrid) cosmeticosGrid.innerHTML = '';
        if(perfumesGrid) perfumesGrid.innerHTML = '';

        products.forEach(product=>{
            const card = document.createElement('article');
            card.className = 'card animate-on-scroll';
            card.dataset.productId = product.id;
            card.dataset.price = product.price.toFixed(2);
            card.dataset.category = product.category || 'cosmetico';
            const images = getProductImages(product);
            const primaryImage = images[0] || 'https://via.placeholder.com/300x200.png?text=Produto';
            const thumbsMarkup = images.length > 1 ? `<div class="card-thumbs">${images.slice(0, 3).map((image, index) => `<img class="card-thumb${index === 0 ? ' active' : ''}" src="${image}" alt="${product.title} ${index + 1}">`).join('')}</div>` : '';
            card.innerHTML = `
                <div class="card-media">
                    <img class="card-main-image" src="${primaryImage}" alt="${product.title}">
                    ${thumbsMarkup}
                </div>
                <h4>${product.title}</h4>
                <p>${product.description}</p>
                <span class="price">R$ ${product.price.toFixed(2)}</span>
                <div class="stock">Estoque: <span class="stock-count" data-initial="${product.stock}">${product.stock}</span></div>
                <button class="buy-btn btn">${product.stock <= 0 ? 'Esgotado' : 'Comprar'}</button>
            `;

            const targetGrid = product.category === 'perfume' ? perfumesGrid : cosmeticosGrid;
            if(product.category === 'perfume' && perfumesGrid){
                perfumesGrid.appendChild(card.cloneNode(true));
            } else if(cosmeticosGrid){
                cosmeticosGrid.appendChild(card.cloneNode(true));
            }

            if(grid){
                const allCard = card.cloneNode(true);
                grid.appendChild(allCard);
            }

            const renderedCard = product.category === 'perfume' ? perfumesGrid?.lastElementChild : cosmeticosGrid?.lastElementChild;
            if(renderedCard){
                initializeProductCard(renderedCard);
                observer.observe(renderedCard);
            }
            if(grid && grid.lastElementChild){
                initializeProductCard(grid.lastElementChild);
                observer.observe(grid.lastElementChild);
            }
        });

        populateAdminProductSelects();
        renderCarousel();
        setupCategoryFilters();
    }

    function applyCategoryFilter(filter){
        document.querySelectorAll('.filter-btn').forEach(btn=>{
            btn.classList.toggle('active', (btn.dataset.filter || 'all') === filter);
        });
        const cards = document.querySelectorAll('#productsGrid .card');
        cards.forEach(card=>{
            const category = card.dataset.category || 'cosmetico';
            const isVisible = filter === 'all' || category === filter;
            card.style.display = isVisible ? 'block' : 'none';
        });
    }

    function setupCategoryFilters(){
        document.querySelectorAll('.filter-btn').forEach(button=>{
            button.addEventListener('click',()=>{
                applyCategoryFilter(button.dataset.filter || 'all');
            });
        });

        document.querySelectorAll('.nav-list a').forEach(link=>{
            const href = link.getAttribute('href');
            if(href === '#cosmeticos'){
                link.addEventListener('click',(event)=>{
                    event.preventDefault();
                    applyCategoryFilter('cosmetico');
                    document.getElementById('cosmeticos')?.scrollIntoView({behavior:'smooth', block:'start'});
                    history.replaceState(null, '', '#cosmeticos');
                });
            }
            if(href === '#perfumaria'){
                link.addEventListener('click',(event)=>{
                    event.preventDefault();
                    applyCategoryFilter('perfume');
                    document.getElementById('perfumaria')?.scrollIntoView({behavior:'smooth', block:'start'});
                    history.replaceState(null, '', '#perfumaria');
                });
            }
        });
    }

    function renderCarousel(){
        const carousel = document.getElementById('heroCarousel');
        if(!carousel) return;
        const slides = products.filter(product => product.stock > 0);
        const img = carousel.querySelector('img');
        const titleEl = carousel.querySelector('.card-title');
        const priceEl = carousel.querySelector('.card-price');

        if(!slides.length){
            if(img) img.src = 'https://via.placeholder.com/320x220.png?text=Sem+Produtos';
            if(titleEl) titleEl.textContent = 'Sem produtos disponíveis';
            if(priceEl) priceEl.textContent = 'Aguarde novidades';
            return;
        }

        let idx = parseInt(carousel.dataset.currentIndex || '0', 10);
        if(idx < 0 || idx >= slides.length) idx = 0;

        function show(i){
            const slide = slides[i];
            if(!slide || !img) return;
            const imageUrl = getProductPrimaryImage(slide);
            img.src = `${imageUrl}${imageUrl.includes('?') ? '&' : '?'}t=${Date.now()}`;
            img.alt = slide.title;
            if(titleEl) titleEl.textContent = slide.title;
            if(priceEl) priceEl.textContent = `R$ ${slide.price.toFixed(2)}`;
            carousel.dataset.currentIndex = String(i);
        }

        show(idx);
        const prev = carousel.querySelector('.carousel-btn.prev');
        const next = carousel.querySelector('.carousel-btn.next');
        if(prev && next){
            prev.onclick = ()=>{ idx = (idx - 1 + slides.length) % slides.length; show(idx); };
            next.onclick = ()=>{ idx = (idx + 1) % slides.length; show(idx); };
        }
        if(carousel._interval){
            clearInterval(carousel._interval);
        }
    }

    applySiteTexts();
    populateTextEditInputs();
    renderProducts();

    // --- Carrinho ---
    let cart = loadCart();

    const cartToggle = document.getElementById('cartToggle');
    const closeCart = document.getElementById('closeCart');
    const cartEl = document.getElementById('cart');
    const cartList = document.getElementById('cartList');
    const userOrdersList = document.getElementById('userOrdersList');
    const adminOrdersList = document.getElementById('adminOrdersList');
    const adminHistoryPanel = document.querySelector('.admin-history-panel');
    const cartCount = document.getElementById('cart-count');
    const cartTotalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const adminToggle = document.getElementById('adminToggle');
    const adminForm = document.getElementById('adminForm');
    const adminMessage = document.getElementById('adminMessage');
    const adminSection = document.getElementById('admin');
    const ADMIN_PASSWORD = '131415Sa@131415';
    const adminUnlocked = sessionStorage.getItem('adminUnlocked') === 'true';

    if(adminSection){
        if(adminUnlocked){
            adminSection.classList.remove('hidden');
            adminSection.setAttribute('aria-hidden','false');
        } else {
            adminSection.classList.add('hidden');
            adminSection.setAttribute('aria-hidden','true');
        }
    }

    function loadCart(){
        try{
            const raw = localStorage.getItem(CART_KEY);
            return raw? JSON.parse(raw) : {};
        }catch(e){ return {}; }
    }
    function saveCart(){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }

    function loadOrders(){
        try{
            const raw = localStorage.getItem(ORDERS_KEY);
            return raw ? JSON.parse(raw) : [];
        }catch(e){ return []; }
    }

    function saveOrders(orders){ localStorage.setItem(ORDERS_KEY, JSON.stringify(orders)); }

    function getCustomerId(){
        try{
            let customerId = localStorage.getItem(CUSTOMER_KEY);
            if(!customerId){
                customerId = `cliente_${Date.now()}_${Math.random().toString(16).slice(2)}`;
                localStorage.setItem(CUSTOMER_KEY, customerId);
            }
            return customerId;
        }catch(e){ return 'cliente_local'; }
    }

    function renderOrderHistory(){
        const orders = loadOrders();
        const customerId = getCustomerId();
        const isAdmin = sessionStorage.getItem('adminUnlocked') === 'true';
        const userOrders = orders.filter(order => order.customerId === customerId);

        if(adminHistoryPanel){
            adminHistoryPanel.classList.toggle('hidden', !isAdmin);
        }

        if(userOrdersList){
            userOrdersList.innerHTML = userOrders.length ? userOrders.map(order => `
                <article class="history-item">
                    <strong>${order.createdAt}</strong>
                    <span class="history-status">${order.status}</span>
                    <p>Total: R$ ${order.total.toFixed(2)}</p>
                    <ul>${order.items.map(item => `<li>${item.qty} x ${item.title} · R$ ${item.price.toFixed(2)} cada</li>`).join('')}</ul>
                </article>
            `).join('') : '<div class="history-empty">Nenhum pedido seu foi registrado ainda.</div>';
        }

        if(adminOrdersList){
            adminOrdersList.innerHTML = orders.length ? orders.map(order => `
                <article class="history-item">
                    <strong>${order.createdAt}</strong>
                    <span class="history-status">${order.status}</span>
                    <p>Cliente: ${order.customerLabel || 'Cliente'} · Total: R$ ${order.total.toFixed(2)}</p>
                    <ul>${order.items.map(item => `<li>${item.qty} x ${item.title} · R$ ${item.price.toFixed(2)} cada</li>`).join('')}</ul>
                </article>
            `).join('') : '<div class="history-empty">Nenhum pedido foi registrado ainda.</div>';
        }
    }

    function addToCart(item){
        const product = getProductById(item.id);
        if(!product) return;

        const currentQty = cart[item.id]?.qty || 0;
        if(product.stock <= 0 || currentQty >= product.stock){
            alert('Não há estoque suficiente para adicionar mais unidades deste produto.');
            return;
        }

        const image = item.image || getProductPrimaryImage(product) || 'https://via.placeholder.com/120x80.png?text=Produto';

        if(!cart[item.id]){
            cart[item.id] = {id:item.id,title:item.title,price:item.price,qty:0,image};
        }

        cart[item.id].qty += 1;
        cart[item.id].title = cart[item.id].title || item.title;
        cart[item.id].price = cart[item.id].price || item.price;
        cart[item.id].image = cart[item.id].image || image;

        saveCart();
        updateCartCount();
    }

    function updateCartCount(){
        const count = Object.values(cart).reduce((s,i)=>s+i.qty,0);
        if(cartCount) cartCount.textContent = String(count);
    }

    function getStock(id){
        return getProductById(id)?.stock || 0;
    }

    function populateAdminProductSelects(){
        const stockSelect = document.getElementById('stockProductSelect');
        const editSelect = document.getElementById('editProductSelect');
        const removeSelect = document.getElementById('removeProductSelect');
        const stockInput = document.getElementById('stockQuantity');
        const selects = [stockSelect, editSelect, removeSelect].filter(Boolean);

        selects.forEach(select=>{
            const currentValue = select.value;
            select.innerHTML = '<option value="">Selecione um produto</option>';
            document.querySelectorAll('.card').forEach(card=>{
                const id = card.dataset.productId;
                const title = card.querySelector('h4')?.textContent?.trim() || 'Produto';
                const stockValue = card.querySelector('.stock-count')?.textContent || '0';
                if(!id) return;
                const option = document.createElement('option');
                option.value = id;
                option.textContent = select === stockSelect ? `${title} (estoque: ${stockValue})` : title;
                select.appendChild(option);
            });

            if(currentValue && Array.from(select.options).some(option=>option.value===currentValue)){
                select.value = currentValue;
            } else if(select.options.length > 1){
                select.value = select.options[1].value;
            }
        });

        if(stockInput && stockSelect?.value){
            const selectedCard = document.querySelector(`.card[data-product-id="${stockSelect.value}"]`);
            stockInput.value = selectedCard?.querySelector('.stock-count')?.textContent || '';
        } else if(stockInput){
            stockInput.value = '';
        }
    }

    function setStock(id,qty){
        const product = getProductById(id);
        if(!product) return;
        product.stock = Math.max(0, qty);
        saveProducts(products);
        renderProducts();
    }

    function renderCart(){
        if(!cartList) return;
        cartList.innerHTML = '';
        let total = 0;
        Object.values(cart).forEach(i=>{
            const li = document.createElement('li'); li.className='cart-item';
            const subtotal = (i.price * i.qty);
            const product = getProductById(i.id);
            const imageUrl = i.image || getProductPrimaryImage(product) || 'https://via.placeholder.com/120x80.png?text=Produto';
            li.innerHTML = `
                <img src="${imageUrl}" alt="${i.title}">
                <div class="meta">
                    <div class="title">${i.title}</div>
                    <div class="price-line">R$ ${i.price.toFixed(2)} cada</div>
                    <div class="subtotal-line">Subtotal: R$ <span class="subtotal">${subtotal.toFixed(2)}</span></div>
                </div>
                <div class="line-actions">
                    <button class="btn small dec" data-id="${i.id}">−</button>
                    <span class="qty">${i.qty}</span>
                    <button class="btn small inc" data-id="${i.id}">+</button>
                    <button class="btn small remove" data-id="${i.id}">Remover</button>
                </div>
            `;
            cartList.appendChild(li);
            total += i.price * i.qty;
        });
        if(cartTotalEl) cartTotalEl.textContent = total.toFixed(2);
        updateCartCount();

        // bind controls
        cartList.querySelectorAll('.dec').forEach(b=>{
            b.addEventListener('click',()=>{
                const id = b.dataset.id; if(!cart[id]) return;
                cart[id].qty -= 1;
                if(cart[id].qty <= 0){ delete cart[id]; }
                saveCart(); renderCart();
            });
        });
        cartList.querySelectorAll('.inc').forEach(b=>{
            b.addEventListener('click',()=>{
                const id = b.dataset.id; if(!cart[id]) return;
                const currentProduct = getProductById(id);
                if(!currentProduct){ alert('Produto não encontrado.'); return; }
                if(currentProduct.stock <= 0 || cart[id].qty >= currentProduct.stock){
                    alert('Não há estoque suficiente para adicionar mais unidades deste produto.');
                    return;
                }
                cart[id].qty += 1;
                saveCart(); renderCart();
            });
        });

        // bind remove buttons (remove all qty)
        cartList.querySelectorAll('.remove').forEach(b=>{
            b.addEventListener('click',()=>{
                const id = b.dataset.id;
                if(!cart[id]) return;
                delete cart[id]; saveCart(); renderCart();
            });
        });
    }

    // toggle cart
    if(cartToggle){ cartToggle.addEventListener('click',()=>{ cartEl.classList.add('open'); cartEl.setAttribute('aria-hidden','false'); renderCart(); }); }
    if(closeCart){ closeCart.addEventListener('click',()=>{ cartEl.classList.remove('open'); cartEl.setAttribute('aria-hidden','true'); }); }

    // checkout -> envia via WhatsApp
    if(checkoutBtn){
        checkoutBtn.addEventListener('click',()=>{
            if(Object.keys(cart).length===0){ alert('Seu carrinho está vazio.'); return; }

            Object.values(cart).forEach(item=>{
                const product = getProductById(item.id);
                if(product){
                    product.stock = Math.max(0, product.stock - item.qty);
                }
            });
            saveProducts(products);
            renderProducts();

            let lines = ['Novo pedido - Luci Cosméticos'];
            let total = 0;
            const orderItems = Object.values(cart).map(i=>{
                const subtotal = i.qty * i.price;
                total += subtotal;
                lines.push(`${i.qty} x ${i.title} - R$ ${i.price.toFixed(2)} cada`);
                return {id:i.id,title:i.title,price:i.price,qty:i.qty,subtotal};
            });
            lines.push(`Total: R$ ${total.toFixed(2)}`);
            lines.push('Contato: 84 8168-2685');
            const msg = encodeURIComponent(lines.join('\n'));
            const phone = '558481682685';
            const url = `https://wa.me/${phone}?text=${msg}`;

            const orders = loadOrders();
            orders.unshift({
                id: `pedido_${Date.now()}_${Math.random().toString(16).slice(2)}`,
                customerId: getCustomerId(),
                customerLabel: 'Cliente',
                createdAt: new Date().toLocaleString('pt-BR'),
                status: 'Concluído',
                total,
                items: orderItems
            });
            saveOrders(orders);
            renderOrderHistory();

            cart = {};
            saveCart();
            renderCart();
            window.open(url, '_blank');
        });
    }

    // inicializa
    renderCart();
    renderOrderHistory();

    // animações: marcar body como carregado e observar elementos para animação ao rolar
    setTimeout(()=>document.body.classList.add('is-loaded'),80);
    document.querySelectorAll('.animate-on-scroll').forEach(el=>observer.observe(el));

    if(adminToggle){
        adminToggle.addEventListener('click',()=>{
            const password = prompt('Digite a senha de administrador:');
            if(password === ADMIN_PASSWORD){
                if(adminSection){
                    adminSection.classList.remove('hidden');
                    adminSection.setAttribute('aria-hidden','false');
                }
                sessionStorage.setItem('adminUnlocked','true');
                renderOrderHistory();
                if(adminMessage){
                    adminMessage.textContent = 'Seção administrativa liberada.';
                    adminMessage.className = 'admin-message success';
                }
            } else {
                alert('Senha incorreta. A seção administrativa permanece oculta.');
            }
        });
    }

    if(adminForm){
        adminForm.addEventListener('submit',(e)=>{
            e.preventDefault();
            const password = document.getElementById('adminPassword')?.value || '';
            const name = document.getElementById('adminName')?.value.trim();
            const description = document.getElementById('adminDescription')?.value.trim();
            const priceValue = (document.getElementById('adminPrice')?.value || '').replace(',', '.').replace(/[^0-9.]/g, '');
            const stockValue = parseInt(document.getElementById('adminStock')?.value||'0',10);
            const image1 = document.getElementById('adminImage1')?.value.trim() || '';
            const image2 = document.getElementById('adminImage2')?.value.trim() || '';
            const image3 = document.getElementById('adminImage3')?.value.trim() || '';
            const image = [image1, image2, image3].find(Boolean) || 'https://via.placeholder.com/300x200.png?text=Novo+Produto';
            const images = [image1, image2, image3].filter(Boolean).slice(0, 3);
            if(password !== ADMIN_PASSWORD){
                if(adminMessage){
                    adminMessage.textContent = 'Senha incorreta. Produto não adicionado.';
                    adminMessage.className = 'admin-message error';
                }
                return;
            }
            if(!name || !description || !priceValue || isNaN(stockValue) || stockValue <= 0){
                if(adminMessage){
                    adminMessage.textContent = 'Preencha nome, descrição, preço e estoque corretamente.';
                    adminMessage.className = 'admin-message error';
                }
                return;
            }
            const price = parseFloat(priceValue);
            const category = document.getElementById('adminCategory')?.value || 'cosmetico';
            const id = `p_admin_${Date.now()}`;
            addNewProduct({id,title:name,description,price,stock:stockValue,image,images,category});
            if(adminMessage){
                adminMessage.textContent = 'Produto adicionado com sucesso!';
                adminMessage.className = 'admin-message success';
            }
            adminForm.reset();
        });
    }

    const stockForm = document.getElementById('stockForm');
    const stockMessage = document.getElementById('stockMessage');
    const stockSelect = document.getElementById('stockProductSelect');
    const stockInput = document.getElementById('stockQuantity');
    const removeProductForm = document.getElementById('removeProductForm');
    const removeProductMessage = document.getElementById('removeProductMessage');
    const removeProductSelect = document.getElementById('removeProductSelect');
    const textEditForm = document.getElementById('textEditForm');
    const textEditMessage = document.getElementById('textEditMessage');
    storeNameInput = document.getElementById('storeNameInput');
    homeTitleInput = document.getElementById('homeTitleInput');
    productsLabelInput = document.getElementById('productsLabelInput');
    cosmeticsLabelInput = document.getElementById('cosmeticsLabelInput');
    perfumesLabelInput = document.getElementById('perfumesLabelInput');
    aboutLabelInput = document.getElementById('aboutLabelInput');
    const editProductForm = document.getElementById('editProductForm');
    const editProductMessage = document.getElementById('editProductMessage');
    const editProductSelect = document.getElementById('editProductSelect');
    const editProductName = document.getElementById('editProductName');
    const editProductDescription = document.getElementById('editProductDescription');
    const editProductPrice = document.getElementById('editProductPrice');
    const editProductImage = document.getElementById('editProductImage');

    function fillEditProductForm(productId){
        if(!productId || !editProductName || !editProductDescription || !editProductPrice || !editProductImage1 || !editProductImage2 || !editProductImage3) return;
        const product = getProductById(productId);
        const title = product?.title || '';
        const description = product?.description || '';
        const price = product?.price?.toFixed(2) || '0';
        const images = getProductImages(product);
        editProductName.value = title;
        editProductDescription.value = description;
        editProductPrice.value = parseFloat(price).toFixed(2).replace('.', ',');
        editProductImage1.value = images[0] || '';
        editProductImage2.value = images[1] || '';
        editProductImage3.value = images[2] || '';
    }

    if(editProductSelect){
        editProductSelect.addEventListener('change',()=>fillEditProductForm(editProductSelect.value));
    }

    if(editProductForm){
        editProductForm.addEventListener('submit',(e)=>{
            e.preventDefault();
            const password = document.getElementById('adminPassword')?.value || '';
            const selectedId = editProductSelect?.value || '';
            const name = editProductName?.value.trim();
            const description = editProductDescription?.value.trim();
            const priceValue = (editProductPrice?.value || '').replace(',', '.').replace(/[^0-9.]/g, '');
            const image1 = editProductImage1?.value.trim() || '';
            const image2 = editProductImage2?.value.trim() || '';
            const image3 = editProductImage3?.value.trim() || '';
            const images = [image1, image2, image3].filter(Boolean).slice(0, 3);
            const image = images[0] || 'https://via.placeholder.com/300x200.png?text=Produto';

            if(password !== ADMIN_PASSWORD){
                if(editProductMessage){
                    editProductMessage.textContent = 'Senha incorreta. Alterações não salvas.';
                    editProductMessage.className = 'admin-message error';
                }
                return;
            }
            if(!selectedId || !name || !description || !priceValue || isNaN(parseFloat(priceValue))){
                if(editProductMessage){
                    editProductMessage.textContent = 'Preencha corretamente o produto, nome, descrição, preço e imagem.';
                    editProductMessage.className = 'admin-message error';
                }
                return;
            }

            const price = parseFloat(priceValue);
            updateProductInList(selectedId, { title: name, description, price, image, images });
            if(editProductMessage){
                editProductMessage.textContent = 'Produto atualizado com sucesso!';
                editProductMessage.className = 'admin-message success';
            }
        });
    }

    if(stockSelect && stockInput){
        stockSelect.addEventListener('change',()=>{
            const selectedId = stockSelect.value;
            if(!selectedId){
                stockInput.value = '';
                return;
            }
            const selectedCard = document.querySelector(`.card[data-product-id="${selectedId}"]`);
            stockInput.value = selectedCard?.querySelector('.stock-count')?.textContent || '';
        });
    }

    if(stockForm){
        stockForm.addEventListener('submit',(e)=>{
            e.preventDefault();
            const password = document.getElementById('adminPassword')?.value || '';
            const selectedId = stockSelect?.value || '';
            const newStock = parseInt(stockInput?.value||'0',10);
            if(password !== ADMIN_PASSWORD){
                if(stockMessage){
                    stockMessage.textContent = 'Senha incorreta. Estoque não atualizado.';
                    stockMessage.className = 'admin-message error';
                }
                return;
            }
            if(!selectedId){
                if(stockMessage){
                    stockMessage.textContent = 'Selecione um produto para atualizar o estoque.';
                    stockMessage.className = 'admin-message error';
                }
                return;
            }
            if(isNaN(newStock) || newStock < 0){
                if(stockMessage){
                    stockMessage.textContent = 'Informe um valor de estoque válido.';
                    stockMessage.className = 'admin-message error';
                }
                return;
            }
            setStock(selectedId, newStock);
            if(stockMessage){
                stockMessage.textContent = 'Estoque atualizado com sucesso!';
                stockMessage.className = 'admin-message success';
            }
            stockForm.reset();
            if(stockSelect && selectedId){ stockSelect.value = selectedId; }
            populateAdminProductSelects();
        });
    }

    if(removeProductForm){
        removeProductForm.addEventListener('submit',(e)=>{
            e.preventDefault();
            const password = document.getElementById('adminPassword')?.value || '';
            const selectedId = removeProductSelect?.value || '';
            if(password !== ADMIN_PASSWORD){
                if(removeProductMessage){
                    removeProductMessage.textContent = 'Senha incorreta. Produto não removido.';
                    removeProductMessage.className = 'admin-message error';
                }
                return;
            }
            if(!selectedId){
                if(removeProductMessage){
                    removeProductMessage.textContent = 'Selecione um produto para remover.';
                    removeProductMessage.className = 'admin-message error';
                }
                return;
            }
            const removed = removeProduct(selectedId);
            if(removeProductMessage){
                removeProductMessage.textContent = removed ? 'Produto removido com sucesso!' : 'Não foi possível remover este produto.';
                removeProductMessage.className = removed ? 'admin-message success' : 'admin-message error';
            }
            removeProductForm.reset();
            populateAdminProductSelects();
        });
    }

    if(textEditForm){
        textEditForm.addEventListener('submit',(e)=>{
            e.preventDefault();
            const password = document.getElementById('adminPassword')?.value || '';
            if(password !== ADMIN_PASSWORD){
                if(textEditMessage){
                    textEditMessage.textContent = 'Senha incorreta. Nomes não alterados.';
                    textEditMessage.className = 'admin-message error';
                }
                return;
            }

            const texts = loadSiteTexts();
            texts.storeName = storeNameInput?.value.trim() || 'Luci Cosméticos';
            texts.homeTitle = homeTitleInput?.value.trim() || 'Luci Cosméticos';
            texts.productsLabel = productsLabelInput?.value.trim() || 'Produtos';
            texts.cosmeticsLabel = cosmeticsLabelInput?.value.trim() || 'Cosméticos';
            texts.perfumesLabel = perfumesLabelInput?.value.trim() || 'Perfumes';
            texts.aboutLabel = aboutLabelInput?.value.trim() || 'Sobre';
            saveSiteTexts(texts);
            applySiteTexts();

            if(textEditMessage){
                textEditMessage.textContent = 'Nomes atualizados com sucesso!';
                textEditMessage.className = 'admin-message success';
            }
        });
    }

});
