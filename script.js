// --- Global State ---
const API_BASE_URL = 'https://tamirat-genral-trading.onrender.com/api';
const SERVER_URL = 'https://tamirat-genral-trading.onrender.com';
const LANG_STORAGE_KEY = 'tgt_lang';
const THEME_STORAGE_KEY = 'tgt_theme';

let cart = [];
let products = [];
let wishlist = [];
let toastTimer = null;
let currentLang = 'en';
let latestPaymentMethodVal = '';

// --- Bilingual Dictionary (EN / አማ) ---
const I18N = {
    en: {
        'top.bar': 'Source • Build • Supply • Grow | General Trading for Retail & Wholesale Orders!',
        'search.ph': 'Search trading items...',
        'action.wishlist': 'Wishlist',
        'action.cart': 'Cart',
        'nav.home': 'Home',
        'nav.retail': 'Retail Shopping',
        'nav.wholesale': 'Wholesale & Bulk',
        'nav.checkout': 'Orders & Checkout',
        'nav.about': 'About Us',
        'nav.contact': 'Contact',
        'hero.subtitle': 'Quality. Reliability. Variety.',
        'hero.title': 'Your One-Stop General Trading Hub',
        'hero.desc': 'Supplying building materials, stationery, cleaning supplies, office essentials, and everyday trading goods in both retail and wholesale quantities.',
        'hero.shop_retail': 'Shop Retail',
        'hero.explore_wholesale': 'Explore Wholesale',
        'hero.supplier': 'Retail & Wholesale Supplier',
        'trust.delivery_title': 'Fast Delivery',
        'trust.delivery_desc': 'Prompt delivery right to your door',
        'trust.payment_title': 'Secure Payment',
        'trust.payment_desc': 'Telebirr, CBE, Abyssinia, Cash, or Credit',
        'trust.quality_title': 'Trusted Quality',
        'trust.quality_desc': 'Reliable goods across categories',
        'trust.wholesale_title': 'Wholesale Options',
        'trust.wholesale_desc': 'Flexible bulk & unit supply',
        'retail.tag': 'Retail Shopping',
        'retail.title': 'Everyday & Unit Items',
        'wholesale.tag': 'Wholesale Shopping',
        'wholesale.title': 'Bulk & Package Supply',
        'go.checkout': 'Go to Checkout →',
        'go.summary': 'Order Summary →',
        'retail.loading': 'Loading Retail Items...',
        'wholesale.loading': 'Loading Wholesale Items...',
        'retail.empty': 'No retail items available.',
        'wholesale.empty': 'No wholesale items available.',
        'server.err_retail': 'Could not connect to server. Please verify the backend is running.',
        'server.err_wholesale': 'Could not connect to server.',
        'checkout.heading': 'Guest Checkout & Order Form',
        'checkout.subtitle': 'Review your selected items and total order amount, then fill in your delivery details.',
        'cart.title': 'Your Shopping Cart',
        'cart.empty': 'Your cart is empty. Please select items.',
        'cart.total': 'Total Order Amount:',
        'form.title': 'Delivery & Payment Information',
        'form.name': 'Full Name',
        'form.name_ph': 'e.g., Abebe Kebede',
        'form.phone': 'Phone Number',
        'form.address': 'Delivery Address / Location',
        'form.address_ph': 'Where should we deliver? (e.g., Debre Birhan, Ethiopia)',
        'form.payment': 'Payment Method',
        'form.proof': 'Payment Screenshot / Receipt',
        'form.proof_hint': 'Upload your Telebirr, CBE, or Abyssinia transfer screenshot (JPG, PNG, WEBP, or PDF).',
        'form.submit': 'Place Order',
        'form.submitting': 'Sending...',
        'about.badge': 'About Us',
        'about.desc': 'Tamirat General Trading supplies building materials, stationery, cleaning goods, office supplies, and general merchandise with dependable service for retail and wholesale customers.',
        'about.cta': 'Browse Products',
        'footer.desc': 'Source • Build • Supply • Grow. Your trusted general trading partner for retail and wholesale goods.',
        'footer.links': 'Quick Links',
        'footer.retail': 'Retail',
        'footer.wholesale': 'Wholesale',
        'footer.checkout': 'Checkout',
        'footer.location': 'Debre Birhan, Ethiopia',
        'footer.rights': '© 2026 Tamirat General Trading. All rights reserved.',
        'confirm.title': 'Confirm Your Order',
        'confirm.desc': 'Please review your details before sending to <strong>Tamirat General Trading</strong>.',
        'confirm.cancel': 'Cancel',
        'confirm.ok': 'OK / Confirm',
        'success.title': 'Order Received!',
        'success.desc': '<strong>Tamirat General Trading</strong> has received your order. We will confirm by phone shortly.',
        'success.ok': 'OK',
        'pay.telebirr': '<b>Telebirr Account:</b> Tamirat Hailemariam Wube (0919115787)',
        'pay.cbe': '<b>CBE (Commercial Bank of Ethiopia):</b> Acc: 1000306614243 | Name: Tamirat Hailemariam Wube',
        'pay.abyssinia': '<b>Bank of Abyssinia:</b> Acc: 30163354 | Name: Tamirat Hailemariam Wube',
        'pay.credit': '<b>Credit Order:</b> Your order will be recorded in the credit ledger. Please provide valid phone and address.',
        'label.customer': 'Customer',
        'label.guest': 'Customer',
        'label.phone': 'Phone',
        'label.address': 'Address',
        'label.payment': 'Payment Method',
        'label.items': 'Ordered Items',
        'label.total': 'Total Amount',
        'label.qty': 'Qty',
        'label.unit': 'Unit',
        'label.remove': 'Remove',
        'label.proof': 'Screenshot',
        'type.wholesale': 'Wholesale',
        'type.retail': 'Retail',
        'toast.added_cart': 'added to cart.',
        'toast.wishlist_empty': 'No items in Wishlist.',
        'toast.wishlist_added': 'saved to Wishlist.',
        'toast.wishlist_removed': 'removed from Wishlist.',
        'toast.cart_empty': 'Your cart is empty! Please select items.',
        'toast.proof_size': 'Screenshot file must be under 8 MB.',
        'toast.order_cancelled': 'Order cancelled (not sent).',
        'toast.order_failed': 'Failed to send order: ',
        'toast.retry': 'Please try again.',
        'toast.timeout': 'Server took too long to respond (Timeout). Your order may still have arrived.',
        'toast.network': 'Could not connect to server: '
        'form.use_location': 'Use My Location',
        'location.unsupported': 'Browser does not support GPS; please type your address.',
        'location.finding': 'Finding your location...',
        'location.attached': 'Location attached — you can add a landmark above or below.',
        'location.failed': 'Location permission denied or unavailable; please enter your address manually.',
    },
    am: {
        'top.bar': 'ማቅረብ • መገንባት • ማከፋፈል • ማደግ | የችርቻሮ እና የጅምላ ንግድ ማዕከል!',
        'search.ph': 'የንግድ እቃዎችን ይፈልጉ...',
        'action.wishlist': 'ምኞት ዝርዝር',
        'action.cart': 'ጋሪ',
        'nav.home': 'መነሻ',
        'nav.retail': 'ችርቻሮ ግብይት',
        'nav.wholesale': 'ጅምላ እና ብዛት',
        'nav.checkout': 'ትዕዛዝ እና ክፍያ',
        'nav.about': 'ስለ እኛ',
        'nav.contact': 'ያግኙን',
        'hero.subtitle': 'ጥራት። አስተማማኝነት። ብዝሃነት።',
        'hero.title': 'የሁሉም የንግድ እቃዎች ማዕከል',
        'hero.desc': 'የግንባታ እቃዎች፣ የጽህፈት መሳሪያዎች፣ የጽዳት እቃዎች፣ የቢሮ መገልገያዎች እና ዕለታዊ የንግድ እቃዎችን በችርቻሮ እና በጅምላ እናቀርባለን።',
        'hero.shop_retail': 'ችርቻሮ ይግዙ',
        'hero.explore_wholesale': 'ጅምላ ይመልከቱ',
        'hero.supplier': 'የችርቻሮ እና የጅምላ አቅራቢ',
        'trust.delivery_title': 'ፈጣን አቅርቦት',
        'trust.delivery_desc': 'ትዕዛዝዎን በፍጥነት ወደ ደጅዎ እናደርሳለን',
        'trust.payment_title': 'አስተማማኝ ክፍያ',
        'trust.payment_desc': 'ቴሌብር፣ ንግድ ባንክ፣ አቢሲንያ፣ ጥሬ ገንዘብ ወይም ዱቤ',
        'trust.quality_title': 'የታመነ ጥራት',
        'trust.quality_desc': 'በሁሉም ምድቦች አስተማማኝ እቃዎች',
        'trust.wholesale_title': 'የጅምላ አማራጮች',
        'trust.wholesale_desc': 'ተለዋዋጭ የብዛት እና የአሃድ አቅርቦት',
        'retail.tag': 'ችርቻሮ ግብይት',
        'retail.title': 'ዕለታዊ እና የአሃድ እቃዎች',
        'wholesale.tag': 'ጅምላ ግብይት',
        'wholesale.title': 'የጅምላ እና የጥቅል አቅርቦት',
        'go.checkout': 'ወደ ክፍያ ይሂዱ →',
        'go.summary': 'የትዕዛዝ ማጠቃለያ →',
        'retail.loading': 'የችርቻሮ እቃዎች በመጫን ላይ...',
        'wholesale.loading': 'የጅምላ እቃዎች በመጫን ላይ...',
        'retail.empty': 'ምንም የችርቻሮ እቃዎች የሉም።',
        'wholesale.empty': 'ምንም የጅምላ እቃዎች የሉም።',
        'server.err_retail': 'ከሰርቨር ጋር መገናኘት አልተቻለም። እባክዎ ባክ-ኤንድ ሰርቨሩ መነሳቱን ያረጋግጡ።',
        'server.err_wholesale': 'ከሰርቨር ጋር መገናኘት አልተቻለም።',
        'checkout.heading': 'የእንግዳ ክፍያ እና የትዕዛዝ ቅጽ',
        'checkout.subtitle': 'የመረጡትን እቃዎች እና ጠቅላላ ዋጋ ያረጋግጡ፣ ከዚያ የማድረሻ መረጃዎን ይሙሉ።',
        'cart.title': 'የእርስዎ የግብይት ጋሪ',
        'cart.empty': 'ጋሪዎ ባዶ ነው። እባክዎ እቃዎችን ይምረጡ።',
        'cart.total': 'ጠቅላላ የትዕዛዝ ዋጋ:',
        'form.title': 'የማድረሻ እና የክፍያ መረጃ',
        'form.name': 'ሙሉ ስም',
        'form.name_ph': 'ለምሳሌ፦ አበበ ከበደ',
        'form.phone': 'ስልክ ቁጥር',
        'form.address': 'የማድረሻ አድራሻ / ቦታ',
        'form.address_ph': 'የት እናድርስ? (ለምሳሌ፦ ደብረ ብርሃን፣ ኢትዮጵያ)',
        'form.payment': 'የክፍያ መንገድ',
        'form.proof': 'የክፍያ Screenshot / ደረሰኝ',
        'form.proof_hint': 'የቴሌብር፣ የንግድ ባንክ ወይም የአቢሲንያ ባንክ ዝውውር screenshot ያስገቡ (JPG, PNG, WEBP ወይም PDF)።',
        'form.submit': 'ትዕዛዝ ላክ',
        'form.submitting': 'በመላክ ላይ...',
        'about.badge': 'ስለ እኛ',
        'about.desc': 'ታምራት አጠቃላይ ንግድ የግንባታ እቃዎች፣ የጽህፈት መሳሪያዎች፣ የጽዳት እቃዎች፣ የቢሮ እቃዎች እና አጠቃላይ የንግድ እቃዎችን ለችርቻሮ እና ለጅምላ ደንበኞች በአስተማማኝ ሁኔታ ያቀርባል።',
        'about.cta': 'እቃዎችን ይመልከቱ',
        'footer.desc': 'ማቅረብ • መገንባት • ማከፋፈል • ማደግ። የእርስዎ ታማኝ የችርቻሮ እና የጅምላ ንግድ አጋር።',
        'footer.links': 'ፈጣን ማገናኛዎች',
        'footer.retail': 'ችርቻሮ',
        'footer.wholesale': 'ጅምላ',
        'footer.checkout': 'ክፍያ',
        'footer.location': 'ደብረ ብርሃን፣ ኢትዮጵያ',
        'footer.rights': '© 2026 ታምራት አጠቃላይ ንግድ። መብቱ በህግ የተጠበቀ ነው።',
        'confirm.title': 'ትዕዛዝዎን ያረጋግጡ',
        'confirm.desc': 'ትዕዛዙ ወደ <strong>Tamirat General Trading</strong> ከመላኩ በፊት መረጃዎን ይመልከቱ።',
        'confirm.cancel': 'ተመለስ / Cancel',
        'confirm.ok': 'አረጋግጥ / OK',
        'success.title': 'ትዕዛዝዎ ደርሶናል!',
        'success.desc': '<strong>Tamirat General Trading</strong> ትዕዛዝዎን በተሳካ ሁኔታ ተቀብሏል። በቅርቡ በስልክ እናረጋግጣለን።',
        'success.ok': 'እሺ / OK',
        'pay.telebirr': '<b>ቴሌብር አካውንት:</b> Tamirat Hailemariam Wube (0919115787)',
        'pay.cbe': '<b>የኢትዮጵያ ንግድ ባንክ (CBE):</b> Acc: 1000306614243 | Name: Tamirat Hailemariam Wube',
        'pay.abyssinia': '<b>አቢሲንያ ባንክ:</b> Acc: 30163354 | Name: Tamirat Hailemariam Wube',
        'pay.credit': '<b>ዱቤ / Credit Order:</b> ትዕዛዝዎ በዱቤ መዝገብ ይመዘገባል። እባክዎ ትክክለኛ ስልክና አድራሻ ያስገቡ።',
        'label.customer': 'ደንበኛ',
        'label.guest': 'ደንበኛ',
        'label.phone': 'ስልክ',
        'label.address': 'አድራሻ',
        'label.payment': 'የክፍያ መንገድ',
        'label.items': 'የታዘዙ እቃዎች',
        'label.total': 'ጠቅላላ ዋጋ',
        'label.qty': 'ብዛት',
        'label.unit': 'መለኪያ',
        'label.remove': 'አስወግድ',
        'label.proof': 'Screenshot',
        'type.wholesale': 'ጅምላ',
        'type.retail': 'ችርቻሮ',
        'toast.added_cart': 'ወደ ጋሪዎ ገብቷል።',
        'toast.wishlist_empty': 'በ Wishlist ውስጥ የተመረጡ እቃዎች የሉም።',
        'toast.wishlist_added': 'በ Wishlist ተቀምጧል።',
        'toast.wishlist_removed': 'ከ Wishlist ተወግዷል።',
        'toast.cart_empty': 'ጋሪዎ ባዶ ነው! እባክዎ እቃዎችን ይምረጡ።',
        'toast.proof_size': 'የ Screenshot ፋይል ከ 8 MB መብለጥ የለበትም።',
        'toast.order_cancelled': 'ትዕዛዙ ተሰርዟል (አልተላከም)።',
        'toast.order_failed': 'ትዕዛዙን መላክ አልተቻለም: ',
        'toast.retry': 'እባክዎ እንደገና ይሞክሩ።',
        'toast.timeout': 'ሰርቨሩ ለመመለስ ዘግይቷል (Timeout)። ትዕዛዙ ደርሶ ሊሆን ይችላል።',
        'toast.network': 'ከሰርቨር ጋር መገናኘት አልተቻለም: '
        'form.use_location': 'Location አስገባ',
        'location.unsupported': 'Browser-ው GPS አይደግፍም፤ አድራሻውን በጽሑፍ ያስገቡ።',
        'location.finding': 'Location እየተፈለገ ነው...',
        'location.attached': 'Location ተያይዟል — ከላይ ወይም ከታች የሰፈር መለያ መጨመር ትችላላችሁ።',
        'location.failed': 'Location ፈቃድ አልተሰጠም ወይም አልተሳካም፤ አድራሻውን በጽሑፍ ይሙሉ።',
    }
};

function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.en[key] || key;
}

function togglePaymentProofField(val) {
    const proofWrapper = document.getElementById('paymentProofWrapper');
    const proofInput = document.getElementById('paymentProofInput');
    if (!proofWrapper || !proofInput) return;

    const needsProof =
        val === 'Telebirr' ||
        val.includes('CBE') ||
        val.includes('Abyssinia');

    proofWrapper.style.display = needsProof ? 'block' : 'none';
    if (!needsProof) {
        proofInput.value = '';
    }
}

function updatePaymentNoticeText(val) {
    const paymentInfoDiv = document.getElementById('paymentInfoContainer');
    const notice = document.getElementById('bankDetailsNotice');
    if (!paymentInfoDiv || !notice) return;

    if (val === 'Telebirr') {
        paymentInfoDiv.style.display = 'block';
        notice.innerHTML = t('pay.telebirr');
    } else if (val.includes('CBE')) {
        paymentInfoDiv.style.display = 'block';
        notice.innerHTML = t('pay.cbe');
    } else if (val.includes('Abyssinia')) {
        paymentInfoDiv.style.display = 'block';
        notice.innerHTML = t('pay.abyssinia');
    } else if (val === 'Credit') {
        paymentInfoDiv.style.display = 'block';
        notice.innerHTML = t('pay.credit');
    } else {
        paymentInfoDiv.style.display = 'none';
    }

    togglePaymentProofField(val);
}

function applyLanguage(lang) {
    currentLang = lang === 'am' ? 'am' : 'en';
    try {
        localStorage.setItem(LANG_STORAGE_KEY, currentLang);
    } catch (_) {}
    document.documentElement.lang = currentLang;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
        const isActive = btn.getAttribute('data-lang') === currentLang;
        btn.classList.toggle('active', isActive);
        btn.style.background = isActive ? '#3B1C56' : '#F8FAFC';
        btn.style.color = isActive ? '#fff' : '#3B1C56';
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        const val = t(key);
        if (val.includes('<strong>')) {
            el.innerHTML = val;
        } else {
            el.textContent = val;
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.setAttribute('placeholder', t(key));
    });

    if (latestPaymentMethodVal) {
        updatePaymentNoticeText(latestPaymentMethodVal);
    }

    if (Array.isArray(products) && products.length > 0) {
        renderProducts(products);
    }
    updateCartUI();
}

// --- Helpers (Toast, Modal, Timeout Fetch) ---
function escapeHtml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showShopToast(message = '') {
    const toast = document.getElementById('tgtToast');
    const textEl = document.getElementById('tgtToastText');
    if (!toast || !textEl) return;

    const fallback = `Tamirat General Trading — ${t('toast.added_cart')}`;
    textEl.textContent = message || fallback;
    toast.style.display = 'block';

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.style.display = 'none';
    }, 2400);
}

function clearSavedCartKeys() {
    ['cart', 'tgt_cart', 'tamirat_cart', 'shoppingCart'].forEach((key) => {
        try {
            localStorage.removeItem(key);
        } catch (_) {}
    });
}

function showOrderSuccessModal({ orderId, customerName, totalAmount, paymentMethod }) {
    const modal = document.getElementById('orderSuccessModal');
    const receipt = document.getElementById('orderReceiptBox');
    const closeBtn = document.getElementById('closeOrderSuccessBtn');
    if (!modal || !receipt) return;

    receipt.innerHTML = `
        <div><strong>Order ID:</strong> #ORD-${escapeHtml(orderId ?? '-')}</div>
        <div><strong>${escapeHtml(t('label.customer'))}:</strong> ${escapeHtml(customerName || t('label.guest'))}</div>
        <div><strong>${escapeHtml(t('label.payment'))}:</strong> ${escapeHtml(paymentMethod || '-')}</div>
        <div><strong>${escapeHtml(t('label.total'))}:</strong> ${Number(totalAmount || 0).toFixed(2)} ETB</div>
    `;
    modal.style.display = 'flex';

    const card = modal.firstElementChild;
    if (card) {
        card.onclick = (e) => e.stopPropagation();
    }

    modal.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    if (closeBtn) {
        closeBtn.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            cart = [];
            clearSavedCartKeys();
            modal.style.display = 'none';
            window.location.reload();
        };
    }
}

function requestOrderConfirmation(orderData, itemsList) {
    return new Promise((resolve) => {
        const confirmModal = document.getElementById('orderConfirmModal');
        const summaryEl = document.getElementById('orderConfirmSummary');
        const cancelBtn = document.getElementById('cancelOrderConfirmBtn');
        const okBtn = document.getElementById('confirmOrderOkBtn');

        if (!confirmModal || !summaryEl || !cancelBtn || !okBtn) {
            resolve(true);
            return;
        }

        const itemsHtml = (itemsList || [])
            .map((item) => {
                const unitLabel = item.unit || (item.product_type === 'wholesale' ? 'pack' : 'pcs');
                return `<div>• ${escapeHtml(item.name)} — ${Number(item.quantity || 1)} ${escapeHtml(unitLabel)}</div>`;
            })
            .join('');

        const proofLine = orderData.proof_name
            ? `<div><strong>${escapeHtml(t('label.proof'))}:</strong> ${escapeHtml(orderData.proof_name)}</div>`
            : '';

        summaryEl.innerHTML = `
            <div><strong>${escapeHtml(t('label.customer'))}:</strong> ${escapeHtml(orderData.customer_name)}</div>
            <div><strong>${escapeHtml(t('label.phone'))}:</strong> ${escapeHtml(orderData.phone)}</div>
            <div><strong>${escapeHtml(t('label.address'))}:</strong> ${escapeHtml(orderData.address)}</div>
            <div><strong>${escapeHtml(t('label.payment'))}:</strong> ${escapeHtml(orderData.payment_method)}</div>
            ${proofLine}
            <div style="margin-top:6px;"><strong>${escapeHtml(t('label.items'))}:</strong>${itemsHtml}</div>
            <div style="margin-top:6px;"><strong>${escapeHtml(t('label.total'))}:</strong> ${Number(orderData.total_amount || 0).toFixed(2)} ETB</div>
        `;

        confirmModal.style.display = 'flex';

        const card = confirmModal.firstElementChild;
        if (card) {
            card.onclick = (e) => e.stopPropagation();
        }

        const cleanup = () => {
            confirmModal.style.display = 'none';
            cancelBtn.onclick = null;
            okBtn.onclick = null;
            confirmModal.onclick = null;
        };

        cancelBtn.onclick = () => {
            cleanup();
            resolve(false);
        };

        okBtn.onclick = () => {
            cleanup();
            resolve(true);
        };

        confirmModal.onclick = (e) => {
            if (e.target === confirmModal) {
                cleanup();
                resolve(false);
            }
        };
    });
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 8000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...options, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}

// --- Hamburger Menu & Dark/Light Theme Toggle ---
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (!menuToggle || !navLinks) return;

    const setMenuState = (open) => {
        navLinks.classList.toggle('active', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        const icon = menuToggle.querySelector('i');
        if (icon) {
            icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
        }
    };

    menuToggle.addEventListener('click', () => {
        setMenuState(!navLinks.classList.contains('active'));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenuState(false));
    });
}

function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    let savedTheme = 'light';
    try {
        savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    } catch (_) {}

    const applyTheme = (theme) => {
        const isDark = theme === 'dark';
        document.body.classList.toggle('dark-theme', isDark);
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = isDark ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
            }
        }
    };

    applyTheme(savedTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = document.body.classList.contains('dark-theme') ? 'light' : 'dark';
            applyTheme(nextTheme);
            try {
                localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
            } catch (_) {}
        });
    }
}

// --- DOM Loaded Event ---
document.addEventListener('DOMContentLoaded', () => {
    initMobileMenu();
    initThemeToggle();

    const wishlistCountEl = document.getElementById('wishlistCount');
    const wishlistBtn = document.getElementById('wishlistBtn');
    const searchInput = document.getElementById('searchInput');

    if (wishlistCountEl) {
        wishlistCountEl.innerText = wishlist.length;
    }

    let savedLang = 'en';
    try {
        savedLang = localStorage.getItem(LANG_STORAGE_KEY) || 'en';
    } catch (_) {}
    document.querySelectorAll('.lang-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            applyLanguage(btn.getAttribute('data-lang'));
        });
    });
    applyLanguage(savedLang);

    fetchProducts();
    setupCheckoutLogic();

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            const productCards = document.querySelectorAll('.product-card');

            productCards.forEach(card => {
                const name = card.getAttribute('data-name') ? card.getAttribute('data-name').toLowerCase() : '';
                card.style.display = name.includes(query) ? 'block' : 'none';
            });
        });
    }

    if (wishlistBtn) {
        wishlistBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (wishlist.length === 0) {
                showShopToast(`Tamirat General Trading — ${t('toast.wishlist_empty')}`);
                return;
            }
            const names = wishlist.map(item => `• ${item.name}`).join('\n');
            alert(`Tamirat General Trading — Wishlist:\n${names}`);
        });
    }

    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
        });
    });
});

const PRODUCTS_CACHE_KEY = 'tamirat_products_cache_v1';

function renderProductSkeletons(grid, count = 4) {
    if (!grid) return;
    grid.innerHTML = Array.from({ length: count }, () => `
        <div class="product-card skeleton-card" style="opacity: 0.6; pointer-events: none;">
            <div style="height: 160px; background: #e2e8f0; border-radius: 8px; margin-bottom: 10px;"></div>
            <div style="height: 16px; width: 70%; background: #e2e8f0; border-radius: 4px; margin-bottom: 8px;"></div>
            <div style="height: 14px; width: 40%; background: #e2e8f0; border-radius: 4px;"></div>
        </div>
    `).join('');
}

// --- Fetch Products from Backend API ---
async function fetchProducts() {
    const retailGrid = document.getElementById('retailProductGrid');
    const wholesaleGrid = document.getElementById('wholesaleProductGrid');

    let hasCached = false;
    try {
        const cached = localStorage.getItem(PRODUCTS_CACHE_KEY);
        if (cached) {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed) && parsed.length > 0) {
                products = parsed;
                renderProducts(products);
                hasCached = true;
            }
        }
    } catch (e) {
        // Ignore storage read errors
    }

    if (!hasCached) {
        renderProductSkeletons(retailGrid);
        renderProductSkeletons(wholesaleGrid);
    }

    try {
        const response = await fetchWithTimeout(`${API_BASE_URL}/products`);
        if (!response.ok) throw new Error('Failed to fetch products');

        const freshProducts = await response.json();
        products = freshProducts;
        renderProducts(products);

        try {
            localStorage.setItem(PRODUCTS_CACHE_KEY, JSON.stringify(freshProducts));
        } catch (e) {
            // Ignore quota errors
        }
    } catch (error) {
        console.error('Error loading products from server:', error);
        if (!hasCached) {
            if (retailGrid) {
                retailGrid.innerHTML = `<p style="color: #64748B;">${escapeHtml(t('server.err_retail'))}</p>`;
            }
            if (wholesaleGrid) {
                wholesaleGrid.innerHTML = `<p style="color: #64748B;">${escapeHtml(t('server.err_wholesale'))}</p>`;
            }
        }
    }
}
// --- Render Products into Retail and Wholesale Grids ---
function renderProducts(items) {
    const retailGrid = document.getElementById('retailProductGrid');
    const wholesaleGrid = document.getElementById('wholesaleProductGrid');

    if (!retailGrid || !wholesaleGrid) return;

    if (items.length === 0) {
        retailGrid.innerHTML = `<p style="color: #64748B;">${escapeHtml(t('retail.empty'))}</p>`;
        wholesaleGrid.innerHTML = `<p style="color: #64748B;">${escapeHtml(t('wholesale.empty'))}</p>`;
        return;
    }
let retailHtml = '';
    let wholesaleHtml = '';

    items.forEach(product => {
        const isWholesale = product.product_type === 'wholesale';
        const unitLabel = product.unit || (isWholesale ? 'pack' : 'pcs');
        const rawImage = product.image_url || product.image || product.photo_url || null;
        const imageUrl = rawImage
            ? (rawImage.startsWith('http://') || rawImage.startsWith('https://')
                ? rawImage
                : `${SERVER_URL}${rawImage.startsWith('/') ? '' : '/'}${rawImage}`)
            : null;
        const isWished = wishlist.some(w => w.id === product.id);
        const safeName = escapeHtml(product.name);
        const defaultCat = isWholesale ? t('type.wholesale') : t('type.retail');
        const safeCategory = escapeHtml(product.category_name || defaultCat);
        const safeUnit = escapeHtml(unitLabel);

        const imgContent = imageUrl
            ? `<img src="${escapeHtml(imageUrl)}" alt="${safeName}" loading="lazy" decoding="async" style="width:100%; height:100%; object-fit:cover;">`
            : `<i class="${isWholesale ? 'fa-solid fa-boxes-stacked' : 'fa-solid fa-box-open'}"></i>`;
        const cardHtml = `
            <div class="product-card" data-name="${safeName}" ${isWholesale ? 'style="border-top: 4px solid #EAB308;"' : ''}>
                <div class="product-img-placeholder" ${isWholesale ? 'style="background: #EFEBF5; color: #3B1C56; position:relative; overflow:hidden;"' : 'style="position:relative; overflow:hidden;"'}>
                    ${imgContent}
                    <button type="button" onclick="toggleWishlist(${product.id})" title="Save to Wishlist" style="position:absolute; top:10px; right:10px; background:white; border:none; border-radius:50%; width:34px; height:34px; cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,0.12); color:${isWished ? '#DC2626' : '#64748B'};">
                        <i class="${isWished ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                    </button>
                </div>
                <div class="product-info">
                    <span class="product-cat" style="color: #CA8A04;">${safeCategory}</span>
                    <h3>${safeName}</h3>
                    <div class="product-bottom">
                        <span class="unit-label" style="color: #3B1C56; font-weight: 600;">${escapeHtml(t('label.unit'))}: ${safeUnit}</span>
                        <button type="button" class="add-cart-btn" onclick="addToCart(${product.id})" title="Add to Cart">
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;

        if (isWholesale) {
            wholesaleHtml += cardHtml;
        } else {
            retailHtml += cardHtml;
        }
    });

    retailGrid.innerHTML = retailHtml || `<p style="color: #64748B;">${escapeHtml(t('retail.empty'))}</p>`;
    wholesaleGrid.innerHTML = wholesaleHtml || `<p style="color: #64748B;">${escapeHtml(t('wholesale.empty'))}</p>`;
}

// --- Wishlist Toggle Logic ---
function toggleWishlist(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const idx = wishlist.findIndex(item => item.id === productId);
    if (idx > -1) {
        wishlist.splice(idx, 1);
        showShopToast(`Tamirat General Trading — "${product.name}" ${t('toast.wishlist_removed')}`);
    } else {
        wishlist.push(product);
        showShopToast(`Tamirat General Trading — "${product.name}" ${t('toast.wishlist_added')}`);
    }

    const wishlistCountEl = document.getElementById('wishlistCount');
    if (wishlistCountEl) {
        wishlistCountEl.innerText = wishlist.length;
    }

    renderProducts(products);
    const searchInput = document.getElementById('searchInput');
    if (searchInput && searchInput.value.trim()) {
        searchInput.dispatchEvent(new Event('input'));
    }
}
// --- Add to Cart Logic ---
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartUI();
    showShopToast(`Tamirat General Trading — "${product.name}" ${t('toast.added_cart')}`);
}

// --- Change Quantity or Remove Item Before Order ---
function updateCartQuantity(productId, delta) {
    const idx = cart.findIndex(item => item.id === productId);
    if (idx === -1) return;

    cart[idx].quantity += delta;
    if (cart[idx].quantity <= 0) {
        cart.splice(idx, 1);
    }
    updateCartUI();
}

function setCartQuantity(productId, rawValue) {
    const idx = cart.findIndex(item => item.id === productId);
    if (idx === -1) return;

    const parsed = parseInt(rawValue, 10);
    if (Number.isNaN(parsed) || parsed <= 0) {
        cart.splice(idx, 1);
    } else {
        const maxStock = Number(cart[idx].stock);
        cart[idx].quantity = Number.isFinite(maxStock) && maxStock > 0 ? Math.min(parsed, maxStock) : parsed;
    }
    updateCartUI();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
}

// --- Update Cart UI & Checkout Total Summary ---
function updateCartUI() {
    const cartCountEl = document.getElementById('cartCount');
    const checkoutCartItems = document.getElementById('checkoutCartItems');
    const checkoutTotalAmount = document.getElementById('checkoutTotalAmount');

    let totalCount = 0;
    let totalPrice = 0;
    let cartHtml = '';

    if (cart.length === 0) {
        if (checkoutCartItems) checkoutCartItems.innerHTML = `<p style="color: #64748B;">${escapeHtml(t('cart.empty'))}</p>`;
        if (checkoutTotalAmount) checkoutTotalAmount.innerText = '0.00 ETB';
        if (cartCountEl) cartCountEl.innerText = '0';
        return;
    }

    cart.forEach(item => {
        const unitLabel = item.unit || (item.product_type === 'wholesale' ? 'pack' : 'pcs');
        const qty = Number(item.quantity || 1);
        const price = Number(item.price || 0);
        totalCount += qty;
        totalPrice += price * qty;
        const typeLabel = item.product_type === 'wholesale' ? t('type.wholesale') : t('type.retail');
        const maxAttr = Number.isFinite(Number(item.stock)) && Number(item.stock) > 0 ? `max="${Number(item.stock)}"` : '';

        cartHtml += `
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-bottom: 10px; border-bottom: 1px solid #F4F6F9; padding-bottom: 8px;">
                <div>
                    <h4 style="font-size: 14px; color: #3B1C56; margin: 0;">${escapeHtml(item.name)}</h4>
                    <span style="font-size: 12px; color: #64748B;">${escapeHtml(t('label.qty'))}: ${qty} ${escapeHtml(unitLabel)} • ${escapeHtml(typeLabel)}</span>
                </div>
                <div style="display: flex; align-items: center; gap: 6px;">
                    <button type="button" onclick="updateCartQuantity(${item.id}, -1)" title="Decrease" style="padding: 2px 8px; border: 1px solid #CBD5E1; background: #F8FAFC; border-radius: 4px; cursor: pointer; font-weight: bold;">-</button>
                    <input type="number" min="1" ${maxAttr} inputmode="numeric" value="${qty}" onchange="setCartQuantity(${item.id}, this.value)" aria-label="Quantity" style="width: 56px; padding: 3px 6px; border: 1px solid #CBD5E1; border-radius: 4px; text-align: center; font-size: 13px; font-weight: 600;">
                    <button type="button" onclick="updateCartQuantity(${item.id}, 1)" title="Increase" style="padding: 2px 8px; border: 1px solid #CBD5E1; background: #F8FAFC; border-radius: 4px; cursor: pointer; font-weight: bold;">+</button>
                    <button type="button" onclick="removeFromCart(${item.id})" title="Remove item" style="margin-left: 4px; padding: 4px 8px; border: none; background: #FEE2E2; color: #DC2626; border-radius: 4px; cursor: pointer; font-size: 12px; font-weight: 600;">
                        <i class="fa-solid fa-trash"></i> ${escapeHtml(t('label.remove'))}
                    </button>
                </div>
            </div>
        `;
    });

    if (checkoutCartItems) checkoutCartItems.innerHTML = cartHtml;
    if (checkoutTotalAmount) checkoutTotalAmount.innerText = totalPrice.toFixed(2) + ' ETB';
    if (cartCountEl) cartCountEl.innerText = totalCount;
}

// --- GPS Location Picker for Delivery Address ---
function initLocationPicker() {
    const btn = document.getElementById('useLocationBtn');
    const addressEl = document.getElementById('custAddress');
    const statusEl = document.getElementById('locationStatus');
    if (!btn || !addressEl) return;

    btn.addEventListener('click', () => {
        if (!navigator.geolocation) {
            if (statusEl) statusEl.textContent = 'Browser-ው GPS አይደግፍም؛ አድራሻውን በጽሑፍ ያስገቡ።';
            return;
        }

        btn.disabled = true;
        if (statusEl) statusEl.textContent = 'Location እየተፈለገ ነው...';

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude.toFixed(6);
                const lng = pos.coords.longitude.toFixed(6);
                const mapLink = `https://www.google.com/maps?q=${lat},${lng}`;
                const currentText = addressEl.value.trim();

                if (!currentText.includes('google.com/maps')) {
                    addressEl.value = currentText
                        ? `${currentText} | GPS: ${mapLink}`
                        : `GPS: ${mapLink}`;
                }

                if (statusEl) statusEl.textContent = 'Location ተያይዟል — ከላይ ወይም ከታች የሰፈር መለያ መጨመር ትችላላችሁ።';
                btn.disabled = false;
            },
            () => {
                if (statusEl) statusEl.textContent = 'Location ፈቃድ አልተሰጠም ወይም አልተሳካም፤ አድራሻውን በጽሑፍ ይሙሉ።';
                btn.disabled = false;
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });
}

document.addEventListener('DOMContentLoaded', initLocationPicker);

// --- Checkout & Payment Method Logic ---
function setupCheckoutLogic() {
    const paymentMethodSelect = document.getElementById('paymentMethod');
    const checkoutForm = document.getElementById('customerOrderForm');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    const proofInput = document.getElementById('paymentProofInput');

    if (!paymentMethodSelect || !checkoutForm) return;

    const paymentInfoDiv = document.createElement('div');
    paymentInfoDiv.id = 'paymentInfoContainer';
    paymentInfoDiv.style.marginBottom = '15px';
    paymentInfoDiv.style.display = 'none';
    paymentInfoDiv.innerHTML = `
        <div id="bankDetailsNotice" style="background: #F4F6F9; padding: 10px; border-radius: 6px; font-size: 13px; color: #3B1C56; border: 1px solid #E2E8F0;"></div>
    `;
    paymentMethodSelect.parentNode.insertBefore(paymentInfoDiv, paymentMethodSelect.nextSibling);

    paymentMethodSelect.addEventListener('change', (e) => {
        latestPaymentMethodVal = e.target.value;
        updatePaymentNoticeText(latestPaymentMethodVal);
    });

    latestPaymentMethodVal = paymentMethodSelect.value;
    updatePaymentNoticeText(latestPaymentMethodVal);

    checkoutForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        if (cart.length === 0) {
            showShopToast(`Tamirat General Trading — ${t('toast.cart_empty')}`);
            return;
        }

        const custNameVal = document.getElementById('custName').value.trim();
        const custPhoneVal = document.getElementById('custPhone').value.trim();
        const custAddressVal = document.getElementById('custAddress').value.trim();
        const selectedMethod = paymentMethodSelect.value;
        const computedTotal = Number(cart.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)), 0));
        const itemsSnapshot = cart.map(item => ({ ...item }));

        const proofFile = proofInput && proofInput.files && proofInput.files[0] ? proofInput.files[0] : null;
        if (proofFile && proofFile.size > 8 * 1024 * 1024) {
            showShopToast(`Tamirat General Trading — ${t('toast.proof_size')}`);
            return;
        }

        const orderData = {
            customer_name: custNameVal,
            phone: custPhoneVal,
            address: custAddressVal,
            payment_method: selectedMethod,
            proof_name: proofFile ? proofFile.name : '',
            items: itemsSnapshot,
            total_amount: computedTotal
        };

        const confirmed = await requestOrderConfirmation(orderData, itemsSnapshot);
        if (!confirmed) {
            showShopToast(`Tamirat General Trading — ${t('toast.order_cancelled')}`);
            return;
        }

        if (placeOrderBtn) {
            placeOrderBtn.disabled = true;
            placeOrderBtn.textContent = t('form.submitting');
        }

        try {
            const formData = new FormData();
            formData.append('customer_name', custNameVal);
            formData.append('phone', custPhoneVal);
            formData.append('address', custAddressVal);
            formData.append('payment_method', selectedMethod);
            formData.append('total_amount', String(computedTotal));
            formData.append('items_json', JSON.stringify(itemsSnapshot));
            if (proofFile) {
                formData.append('payment_proof', proofFile);
            }

            const response = await fetchWithTimeout(
                `${API_BASE_URL}/orders`,
                {
                    method: 'POST',
                    body: formData
                },
                30000
            );

            const result = await response.json().catch(() => ({}));

            if (response.ok) {
                showOrderSuccessModal({
                    orderId: result.order_id,
                    customerName: custNameVal,
                    totalAmount: computedTotal,
                    paymentMethod: selectedMethod
                });
                cart = [];
                updateCartUI();
                checkoutForm.reset();
                if (proofInput) proofInput.value = '';
                latestPaymentMethodVal = paymentMethodSelect.value;
                updatePaymentNoticeText(latestPaymentMethodVal);
            } else {
                showShopToast(`Tamirat General Trading — ${t('toast.order_failed')}${result.detail || t('toast.retry')}`);
            }
        } catch (error) {
            console.error('Error submitting order:', error);
            if (error && error.name === 'AbortError') {
                showShopToast(`Tamirat General Trading — ${t('toast.timeout')}`);
            } else {
                showShopToast(`Tamirat General Trading — ${t('toast.network')}${error?.message || ''}`);
            }
        } finally {
            if (placeOrderBtn) {
                placeOrderBtn.disabled = false;
                placeOrderBtn.innerHTML = `<span data-i18n="form.submit">${escapeHtml(t('form.submit'))}</span> <i class="fa-solid fa-check" style="color: #EAB308;"></i>`;
            }
        }
    });
}