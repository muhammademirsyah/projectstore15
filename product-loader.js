/**
 * Global Admin Sync
 * Sinkron data produk + settings dari admin ke semua halaman publik.
 */

const STORAGE_KEY = 'ghaniyy_products';

const DEFAULT_SETTINGS = {
  siteName: 'Ghaniyy Store',
  siteDescription: 'Layanan digital terpercaya untuk kebutuhan akademik dan hiburan',
  contactWA: '62895374651500',
  contactEmail: 'cs.ghaniyystore@gmail.com'
};

const DEFAULT_PRODUCTS = [
  { id: 1, name: 'Canva Pro', category: 'Aplikasi Premium', price: 49000, description: 'Desain grafis online dengan template profesional', status: 'ready', discount: 0 },
  { id: 2, name: 'CapCut', category: 'Aplikasi Premium', price: 39000, description: 'Editor video profesional dengan fitur lengkap', status: 'ready', discount: 0 },
  { id: 3, name: 'Netflix Premium', category: 'Aplikasi Premium', price: 59000, description: 'Streaming film dan series tanpa batas', status: 'ready', discount: 0 },
  { id: 4, name: 'Spotify Premium', category: 'Aplikasi Premium', price: 49000, description: 'Musik streaming tanpa iklan', status: 'ready', discount: 0 },
  { id: 5, name: 'ChatGPT Plus', category: 'Aplikasi Premium', price: 129000, description: 'AI chatbot dengan model GPT-4', status: 'ready', discount: 0 },
  { id: 6, name: 'Viu Premium', category: 'Aplikasi Premium', price: 39000, description: 'Streaming drama dan film Asia', status: 'ready', discount: 0 },
  { id: 7, name: 'Cek Turnitin', category: 'Layanan', price: 25000, description: 'Cek keaslian dokumen/skripsi via Turnitin', status: 'ready', discount: 0 }
];

function getAdminData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { products: DEFAULT_PRODUCTS, settings: DEFAULT_SETTINGS };
  }

  try {
    const parsed = JSON.parse(raw);
    return {
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : DEFAULT_PRODUCTS,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) }
    };
  } catch (error) {
    console.warn('Gagal baca data admin, pakai default:', error);
    return { products: DEFAULT_PRODUCTS, settings: DEFAULT_SETTINGS };
  }
}

function formatRupiah(value) {
  return `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
}

function formatWhatsAppDisplay(number) {
  const digits = String(number || '').replace(/\D/g, '');
  if (digits.startsWith('62')) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

function applyGlobalSettings(settings) {
  document.querySelectorAll('.brand-text, .hero-title').forEach((element) => {
    element.textContent = settings.siteName;
  });

  const subtitle = document.querySelector('.hero-subtitle');
  if (subtitle && settings.siteDescription) {
    subtitle.textContent = settings.siteDescription;
  }

  const waNumber = String(settings.contactWA || '').replace(/\D/g, '');
  const waUrlBase = waNumber ? `https://wa.me/${waNumber}` : '';
  const waMessageDefault = 'Halo,%20saya%20tertarik%20dengan%20layanan%20Ghaniyy%20Store';

  if (waUrlBase) {
    document.querySelectorAll('a[href*="wa.me/"]').forEach((link) => {
      const href = link.getAttribute('href') || '';
      const query = href.includes('?') ? href.substring(href.indexOf('?')) : `?text=${waMessageDefault}`;
      link.setAttribute('href', `${waUrlBase}${query}`);
    });
  }

  if (settings.contactEmail) {
    document.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
      link.setAttribute('href', `mailto:${settings.contactEmail}`);
      if (link.textContent.toLowerCase().includes('@')) {
        link.textContent = settings.contactEmail;
      }
    });
  }

  const contactNumberElement = document.querySelector('.kontak-number');
  if (contactNumberElement && settings.contactWA) {
    contactNumberElement.textContent = formatWhatsAppDisplay(settings.contactWA);
  }
}

function createAppCard(product) {
  const container = document.createElement('div');
  container.className = 'app-card';

  const logoMap = {
    'Canva Pro': 'canva-logo.png',
    'CapCut': 'capcut.jpeg',
    'CapCut Pro': 'capcut.jpeg',
    'Netflix Premium': 'netflix-logo.png',
    'Spotify Premium': 'spotify-logo.png',
    'ChatGPT Plus': 'chatgpt-logo.png',
    'Viu Premium': 'viu-logo.png'
  };

  const statusClass = product.status === 'habis' ? 'habis' : product.status === 'promo' ? 'promo' : 'ready';
  const statusText = product.status === 'habis' ? 'Habis' : product.status === 'promo' ? 'Promo' : 'Ready';
  const logoFile = logoMap[product.name] || 'logo1.png';

  container.innerHTML = `
    <div class="app-logo">
      <img src="assets/${logoFile}" alt="${product.name}" />
    </div>
    <div class="app-info">
      <h3>${product.name}</h3>
      <p class="app-desc">${product.description || '-'}</p>
      <div class="app-price-status">
        <div class="app-price">
          <span class="price-label">Harga:</span>
          <span class="price-value">${formatRupiah(product.price)}</span>
          ${product.status === 'promo' && Number(product.discount) > 0 ? `<span class="price-discount">-${product.discount}%</span>` : ''}
        </div>
        <div class="app-status ${statusClass}">${statusText}</div>
      </div>
      <button class="btn-app-order" onclick="orderApp('${product.name}', ${Number(product.price)})" ${product.status === 'habis' ? 'disabled' : ''}>
        ${product.status === 'habis' ? 'Habis' : 'Order Sekarang'}
      </button>
    </div>
  `;

  return container;
}

function renderApplicationProducts(products) {
  const appGrid = document.querySelector('.apps-grid');
  if (!appGrid) return;

  const appProducts = products.filter((item) => item.category === 'Aplikasi Premium');

  if (appProducts.length === 0) return;

  const existingCards = Array.from(appGrid.querySelectorAll('.app-card'));
  const matchedNames = new Set();
  if (existingCards.length > 0) {
    existingCards.forEach((card) => {
      const titleElement = card.querySelector('h3');
      if (!titleElement) return;

      const product = appProducts.find((item) => item.name.trim().toLowerCase() === titleElement.textContent.trim().toLowerCase());
      if (!product) return;

      matchedNames.add(product.name.trim().toLowerCase());

      const imageElement = card.querySelector('.app-logo img');
      const descElement = card.querySelector('.app-desc');
      const priceValueElement = card.querySelector('.price-value');
      const statusElement = card.querySelector('.app-status');
      const orderButton = card.querySelector('.btn-app-order');

      const logoMap = {
        'Canva Pro': 'canva-logo.png',
        'CapCut': 'capcut.jpeg',
        'CapCut Pro': 'capcut.jpeg',
        'Netflix Premium': 'netflix-logo.png',
        'Spotify Premium': 'spotify-logo.png',
        'ChatGPT Plus': 'chatgpt-logo.png',
        'Viu Premium': 'viu-logo.png'
      };

      if (imageElement) imageElement.src = `assets/${logoMap[product.name] || 'logo1.png'}`;
      if (imageElement) imageElement.alt = product.name;
      if (descElement) descElement.textContent = product.description || '-';
      if (priceValueElement) priceValueElement.textContent = formatRupiah(product.price);

      if (statusElement) {
        const statusClass = product.status === 'habis' ? 'habis' : product.status === 'promo' ? 'promo' : 'ready';
        const statusText = product.status === 'habis' ? 'Habis' : product.status === 'promo' ? 'Promo' : 'Ready';
        statusElement.className = `app-status ${statusClass}`;
        statusElement.textContent = statusText;
      }

      if (orderButton) {
        orderButton.disabled = product.status === 'habis';
        orderButton.textContent = product.status === 'habis' ? 'Habis' : 'Order Sekarang';
        orderButton.setAttribute('onclick', `orderApp('${product.name}', ${Number(product.price)})`);
      }
    });
  }

  const missingProducts = appProducts.filter((product) => !matchedNames.has(product.name.trim().toLowerCase()));
  missingProducts.forEach((product, index) => {
    const card = createAppCard(product);
    card.style.animationDelay = `${(existingCards.length + index) * 0.08}s`;
    appGrid.appendChild(card);
  });
}

function renderLayananPageCards(products) {
  const layananCards = document.querySelectorAll('.layanan-card');
  if (layananCards.length === 0) return;

  const layananProducts = products.filter((item) => item.category === 'Layanan');
  if (layananProducts.length === 0) return;

  const layananMap = new Map(layananProducts.map((item) => [item.name.trim().toLowerCase(), item]));
  const matchedNames = new Set();

  layananCards.forEach((card) => {
    const titleElement = card.querySelector('h3');
    if (!titleElement) return;

    const product = layananMap.get(titleElement.textContent.trim().toLowerCase());
    if (!product) return;

    matchedNames.add(product.name.trim().toLowerCase());

    const descElement = card.querySelector('p');
    if (descElement && product.description) {
      descElement.textContent = product.description;
    }

    let priceElement = card.querySelector('.layanan-price');
    if (!priceElement) {
      priceElement = document.createElement('div');
      priceElement.className = 'layanan-price';
      const targetParagraph = card.querySelector('p');
      if (targetParagraph) {
        targetParagraph.insertAdjacentElement('afterend', priceElement);
      } else {
        card.querySelector('.layanan-content')?.appendChild(priceElement);
      }
    }

    priceElement.textContent = formatRupiah(product.price);

    const orderButton = card.querySelector('.btn-order');
    if (orderButton) {
      orderButton.disabled = product.status === 'habis';
      orderButton.textContent = product.status === 'habis' ? 'Habis' : 'Order Sekarang';
      orderButton.setAttribute('onclick', '');
      orderButton.onclick = (event) => {
        event.stopPropagation();
        const message = `Halo Ka, saya mau order ${product.name} - ${formatRupiah(product.price)}`;
        if (typeof window.openAdminWhatsApp === 'function') {
          window.openAdminWhatsApp(message);
        } else {
          window.open(`https://wa.me/62895374651500?text=${encodeURIComponent(message)}`, '_blank');
        }
      };
    }
  });

  const layananGrid = document.querySelector('.layanan-grid');
  if (!layananGrid) return;

  const missingProducts = layananProducts.filter((product) => !matchedNames.has(product.name.trim().toLowerCase()));
  missingProducts.forEach((product, index) => {
    const card = document.createElement('div');
    card.className = 'layanan-card';

    const iconMarkup = product.name.toLowerCase().includes('turnitin')
      ? '<div class="layanan-icon">📄</div>'
      : product.name.toLowerCase().includes('jurnal')
        ? '<div class="layanan-icon">📚</div>'
        : product.name.toLowerCase().includes('powerpoint')
          ? '<div class="layanan-icon">📽️</div>'
          : '<div class="layanan-icon">💼</div>';

    card.innerHTML = `
      <div class="layanan-image">${iconMarkup}</div>
      <div class="layanan-content">
        <h3>${product.name}</h3>
        <p>${product.description || '-'}</p>
        <div class="layanan-price">${formatRupiah(product.price)}</div>
        <ul class="layanan-features">
          <li>✓ Status: ${product.status === 'habis' ? 'Habis' : product.status === 'promo' ? 'Promo' : 'Ready'}</li>
          <li>✓ Layanan profesional</li>
          <li>✓ Fast response</li>
        </ul>
        <button class="btn-order" ${product.status === 'habis' ? 'disabled' : ''}>${product.status === 'habis' ? 'Habis' : 'Order Sekarang'}</button>
      </div>
    `;

    const orderButton = card.querySelector('.btn-order');
    if (orderButton && product.status !== 'habis') {
      orderButton.addEventListener('click', (event) => {
        event.stopPropagation();
        const message = `Halo Ka, saya mau order ${product.name} - ${formatRupiah(product.price)}`;
        if (typeof window.openAdminWhatsApp === 'function') {
          window.openAdminWhatsApp(message);
        } else {
          window.open(`https://wa.me/62895374651500?text=${encodeURIComponent(message)}`, '_blank');
        }
      });
    }

    card.style.animationDelay = `${index * 0.08}s`;
    layananGrid.appendChild(card);
  });
}

function renderHomeWhySection(products) {
  return;
}

function renderHomeServicesHighlight(products) {
  return;
}

function renderAllFromAdmin() {
  const { products, settings } = getAdminData();
  applyGlobalSettings(settings);
  renderApplicationProducts(products);
  renderLayananPageCards(products);
  renderHomeWhySection(products);
  renderHomeServicesHighlight(products);
}

function getAdminWhatsAppNumber() {
  const { settings } = getAdminData();
  return String(settings.contactWA || '').replace(/\D/g, '') || '62895374651500';
}

function openAdminWhatsApp(message) {
  const target = `https://wa.me/${getAdminWhatsAppNumber()}?text=${encodeURIComponent(message || '')}`;
  window.open(target, '_blank');
}

document.addEventListener('DOMContentLoaded', renderAllFromAdmin);

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) {
    renderAllFromAdmin();
  }
});

window.addEventListener('focus', renderAllFromAdmin);

let adminSyncInterval = null;
document.addEventListener('DOMContentLoaded', () => {
  if (!adminSyncInterval) {
    adminSyncInterval = setInterval(renderAllFromAdmin, 2000);
  }
});

window.refreshAllProducts = renderAllFromAdmin;
window.getAdminWhatsAppNumber = getAdminWhatsAppNumber;
window.openAdminWhatsApp = openAdminWhatsApp;
