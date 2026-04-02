window.onload = function() {
    const csvFile = 'productos.csv.csv'; 
    const whatsappNumber = "525528103039";
    let allProducts = [];
    let cart = [];

    // Cargar CSV
    Papa.parse(csvFile, {
        download: true,
        header: true,
        skipEmptyLines: true,
        complete: function(results) {
            allProducts = results.data.map(item => {
                let cleanItem = {};
                for (let key in item) { cleanItem[key.trim()] = item[key]; }
                return cleanItem;
            }).filter(p => p.Title || p.Nombre);
            renderizar(allProducts);
        }
    });

    function renderizar(lista) {
        const contenedor = document.getElementById('product-container');
        if (!contenedor) return;
        contenedor.innerHTML = '';
        lista.forEach((item) => {
            const n = item.Title || item.Nombre || "Perfume";
            const p = item['Variant Price'] || item.Precio || "0.00";
            const i = item['Image Src'] || item.Imagen || 'img/fondo.png.jpeg';
            const card = document.createElement('div');
            card.className = 'product-card';
            card.innerHTML = `
                <img src="${i}" onerror="this.src='img/fondo.png.jpeg'">
                <h3>${n}</h3>
                <p class="precio"><strong>$${p}</strong></p>
                <div class="btns-group">
                    <button class="btn-add-cart" onclick="agregarCarrito('${n.replace(/'/g, "")}', '${p}')">Añadir al Carrito</button>
                    <button class="btn-quick" onclick="whatsappDirecto('${n.replace(/'/g, "")}')">Consulta Rápida</button>
                </div>
            `;
            contenedor.appendChild(card);
        });
    }

    window.filterGender = function(sexo) {
        const filtrados = allProducts.filter(p => {
            const col = Object.keys(p).find(k => k.includes("Sexo objetivo"));
            return col ? (p[col] || "").toLowerCase().trim() === sexo.toLowerCase() : false;
        });
        renderizar(filtrados);
        document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
    };

    window.agregarCarrito = function(nombre, precio) {
        const num = parseFloat(String(precio).replace(/[$,]/g, '')) || 0;
        cart.push({ id: Date.now() + Math.random(), nombre, precio: num });
        document.getElementById('cart-count').innerText = cart.length;
        alert("¡Añadido!");
    };

    window.eliminarDelCarrito = function(id) {
        cart = cart.filter(i => i.id !== id);
        document.getElementById('cart-count').innerText = cart.length;
        actualizarModal();
    };

    function actualizarModal() {
        const items = document.getElementById('cart-items');
        const total = document.getElementById('cart-total');
        if (cart.length === 0) {
            items.innerHTML = "<p style='text-align:center;'>Tu carrito está vacío.</p>";
            total.innerText = "0.00";
            return;
        }
        items.innerHTML = cart.map(c => `
            <div class="cart-item-row">
                <div><strong>${c.nombre}</strong><br>$${c.precio.toFixed(2)}</div>
                <button class="btn-remove" onclick="eliminarDelCarrito(${c.id})">Quitar</button>
            </div>
        `).join('');
        total.innerText = cart.reduce((s, i) => s + i.precio, 0).toFixed(2);
    }

    document.getElementById('btn-cart').onclick = (e) => {
        e.preventDefault();
        actualizarModal();
        document.getElementById('cart-modal').style.display = "block";
    };

    document.getElementById('close-cart').onclick = () => {
        document.getElementById('cart-modal').style.display = "none";
    };

    document.getElementById('btn-whatsapp-cart').onclick = () => {
        if (cart.length === 0) return;
        const msg = `Hola Grupo Miha, quiero pedir:%0A${cart.map(c => "- " + c.nombre).join('%0A')}%0A%0ATotal: $${document.getElementById('cart-total').innerText}`;
        window.open(`https://wa.me/${whatsappNumber}?text=${msg}`, '_blank');
    };

    window.whatsappDirecto = function(n) {
        window.open(`https://wa.me/${whatsappNumber}?text=Hola, me interesa: ${n}`, '_blank');
    };

    document.getElementById('btn-search').onclick = (e) => {
        e.preventDefault();
        const b = document.getElementById('search-bar');
        b.style.display = (b.style.display === 'none') ? 'block' : 'none';
    };

    document.getElementById('input-search').oninput = (e) => {
        const t = e.target.value.toLowerCase();
        renderizar(allProducts.filter(p => (p.Title || p.Nombre || "").toLowerCase().includes(t)));
    };
};