const API_BASE_URL = "https://tamirat-genral-trading.onrender.com/api";
const SERVER_URL = "https://tamirat-genral-trading.onrender.com";
const ADMIN_LANG_STORAGE_KEY = 'tgt_admin_lang';

let allProductsCache = [];   // እቃዎችን በአይነት ለመለየት እንዲመች ማከማቻ
let allCreditsCache = [];    // የዱቤ ደንበኞች ዝርዝር ማከማቻ
let allOrdersCache = [];     // የትዕዛዞች ዝርዝር ማከማቻ
let allCategoriesCache = []; // ምድቦች ማከማቻ
let currentAdminLang = 'en';
// --- Admin Bilingual Dictionary (EN / አማ — እርስዎ / አንቱ) ---
const ADMIN_I18N = {
    en: {
        'doc.title': 'Admin Dashboard - Tamirat General Trading',
        'sidebar.subtitle': 'General Trading Manager',
        'nav.overview': 'Overview',
        'nav.products': 'Products & Stock',
        'nav.categories': 'Categories',
        'nav.orders': 'Orders & Sales',
        'nav.credits': 'ዱቤ / Credit',
        'nav.shop': 'View Shop Site',
        'page.overview': 'Dashboard Overview',
        'page.products': 'Products & Stock',
        'page.categories': 'Categories',
        'page.orders': 'Orders & Sales',
        'page.credits': 'ዱቤ / Credit',
        'header.welcome': 'Welcome, Store Owner!',
        'header.greeting': 'Hi 👋 Admin — Welcome!',
        'menu.change_pw': 'Change Password',
        'menu.refresh': 'Refresh Data',
        'menu.logout': 'Log Out',
        'stat.total_products': 'Total Registered Items',
        'stat.low_stock': 'Low / Out of Stock Items',
        'stat.today_sales': "Today's Total Sales (ETB)",
        'stat.orders': 'Incoming Orders',
        'overview.cat_totals': 'Stock Totals per Category',
        'loading.categories': 'Loading category stock summary...',
        'loading.categories_list': 'Loading category details...',
        'products.title': 'Product List & Stock Control',
        'products.add_btn': 'Add New Item',
        'subtab.retail': 'Retail Items',
        'subtab.wholesale': 'Wholesale Items',
        'th.photo': 'Photo',
        'th.product_name': 'Product Name',
        'th.category': 'Category',
        'th.type': 'Type',
        'th.price': 'Price (ETB)',
        'th.stock': 'Stock & Unit',
        'th.actions': 'Actions',
        'categories.title': 'Category Management',
        'categories.new_label': 'New Category Name',
        'categories.ph': 'e.g., Building Materials, Stationery, Cleaning...',
        'categories.create_btn': 'Create Category',
        'categories.list_title': 'Registered Categories',
        'categories.breakdown_title': 'Item Count & Low/Deducted Stock per Category',
        'orders.title': 'Sales & Orders History',
        'th.order_id': 'Order ID',
        'th.customer': 'Customer Name',
        'th.phone_addr': 'Phone / Address',
        'th.items': 'Ordered Items',
        'th.payment_tx': 'Payment & Tx ID',
        'th.total_etb': 'Total (ETB)',
        'th.status': 'Payment / Order Status',
        'credits.title': 'Customer Credit Ledger',
        'credits.add_btn': 'Record Credit Sale',
        'credit.customers': 'Credit Customers',
        'credit.total_given': 'Total Credit (ETB)',
        'credit.paid': 'Paid Amount (ETB)',
        'credit.remaining': 'Remaining Balance (ETB)',
        'th.phone_item': 'Phone / Item',
        'th.total_credit': 'Total Credit',
        'th.paid': 'Paid',
        'th.remaining': 'Remaining',
        'th.status_short': 'Status',
        'th.record_pay': 'Record Payment',
        'pw.title': 'Change Password',
        'pw.current': 'Current Password',
        'pw.new': 'New Password (min 6 chars)',
        'pw.confirm': 'Confirm New Password',
        'pw.save': 'Save Password',
        'th.item': 'Item',
        'th.type_short': 'Type',
        'th.price_short': 'Price',
        'th.stock_short': 'Stock',
        'prod_modal.title': 'Register New Item',
        'prod_modal.name': 'Product Name',
        'prod_modal.name_ph': 'e.g., Cement, Pen, Cable...',
        'prod_modal.category': 'Category',
        'prod_modal.cat_empty': '-- Create a category first --',
        'prod_modal.type': 'Product Type',
        'type.retail_opt': 'Retail',
        'type.wholesale_opt': 'Wholesale',
        'prod_modal.unit': 'Unit',
        'prod_modal.unit_ph': 'e.g., pcs, kg, pack, dozen, meter...',
        'prod_modal.price': 'Price (ETB)',
        'prod_modal.stock': 'Stock Quantity',
        'prod_modal.image': 'Upload Image',
        'prod_modal.save': 'Save Product',
        'credit_modal.title': 'Record New Credit Sale',
        'credit_modal.name': 'Customer Full Name',
        'credit_modal.name_ph': 'e.g., Dawit Mekonnen',
        'credit_modal.phone': 'Phone Number',
        'credit_modal.item': 'Items Taken / Note',
        'credit_modal.item_ph': 'e.g., 5 bags Cement, 2 packs A4',
        'credit_modal.total': 'Total Credit Amount (ETB)',
        'credit_modal.initial': 'Initial Partial Payment (ETB)',
        'credit_modal.save': 'Save Credit Record',
        'pay_modal.title': 'Record Credit Payment',
        'pay_modal.amount': 'Amount Paid (ETB)',
        'pay_modal.amount_ph': 'e.g., 500',
        'pay_modal.method': 'Payment Method',
        'pay_method.cash': 'Cash',
        'pay_method.bank': 'Bank Transfer',
        'pay_modal.note': 'Note (Optional)',
        'pay_modal.note_ph': 'e.g., Partial payment',
        'pay_modal.save': 'Record Payment',
        'breakdown.retail_stock': 'Retail stock total',
        'breakdown.wholesale_stock': 'Wholesale stock total',
        'breakdown.retail_low': 'Retail (<5)',
        'breakdown.wholesale_low': 'Wholesale (<5)',
        'cat.select_ph': '-- Select Category --',
        'cat.empty': 'No categories registered.',
        'cat.item_count': 'Item varieties',
        'cat.retail_stock': 'Retail stock',
        'cat.wholesale_stock': 'Wholesale stock',
        'cat.click_details': 'Click for details →',
        'cat.low_stock_label': 'Low Stock',
        'cat.stock_ok': 'Stock OK in this category',
        'cat.modal_items': 'Items in category',
        'cat.empty_items': 'No items registered in this category.',
        'cat.created_at': 'Created',
        'prod.empty_retail': 'No retail items registered.',
        'prod.empty_wholesale': 'No wholesale items registered.',
        'order.empty': 'No orders received yet.',
        'order.guest': 'Customer',
        'order.credit_badge': 'Credit',
        'order.status_updated': 'Order #ORD-{id} status updated to "{status}".',
        'order.status_err': 'Could not update payment status.',
        'credit.empty': 'No credit records yet.',
        'credit.settled': 'Settled',
        'credit.due': 'Partial / Due',
        'credit.settled_at': 'Settled',
        'credit.record_btn': 'Record Payment',
        'credit.fully_paid': 'Fully Paid',
        'credit.modal_cust': 'Customer',
        'credit.modal_rem': 'Remaining credit balance',
        'credit.modal_note': 'Items taken / Note',
        'alert.pw_mismatch': 'New password and confirmation do not match.',
        'alert.pw_err': 'Could not change password.',
        'alert.pw_ok': 'Password changed successfully! Please sign in again with your new password.',
        'alert.network': 'Could not connect to server.',
        'alert.need_cat': 'Please create a category first under Categories!',
        'alert.prod_ok': 'Item registered successfully!',
        'alert.prod_err': 'Error occurred: ',
        'alert.cat_ok': 'New category created!',
        'alert.cat_err': 'Could not create category.',
        'alert.credit_exceed': 'Initial payment cannot exceed total credit amount.',
        'alert.credit_ok': 'Credit record saved successfully!',
        'alert.credit_err': 'Could not save credit record.',
        'alert.pay_ok': 'Payment recorded successfully! Remaining balance updated.',
        'alert.pay_err': 'Could not record payment.',
        'confirm.delete_prod': 'Are you sure you want to delete this item?',
        'confirm.delete_cat': 'Are you sure you want to delete this category?'
    },
    am: {
        'doc.title': 'የአስተዳዳሪ ዳሽቦርድ - ታምራት አጠቃላይ ንግድ',
        'sidebar.subtitle': 'የአጠቃላይ ንግድ አስተዳደር',
        'nav.overview': 'አጠቃላይ እይታ',
        'nav.products': 'እቃዎች እና ስቶክ',
        'nav.categories': 'ምድቦች',
        'nav.orders': 'ትዕዛዞች እና ሽያጭ',
        'nav.credits': 'ዱቤ / Credit',
        'nav.shop': 'ሱቁን ይመልከቱ',
        'page.overview': 'አጠቃላይ እይታ',
        'page.products': 'እቃዎች እና ስቶክ',
        'page.categories': 'ምድቦች',
        'page.orders': 'ትዕዛዞች እና ሽያጭ',
        'page.credits': 'ዱቤ / Credit',
        'header.welcome': 'እንኳን ደህና መጡ፣ የሱቁ ባለቤት!',
        'header.greeting': 'Hi 👋 Admin — እንኳን ደህና መጡ!',
        'menu.change_pw': 'የይለፍ ቃል ይቀይሩ',
        'menu.refresh': 'መረጃ ያድሱ',
        'menu.logout': 'ይውጡ',
        'stat.total_products': 'ጠቅላላ የተመዘገቡ እቃዎች',
        'stat.low_stock': 'ያለቁ/የተቀነሱ እቃዎች',
        'stat.today_sales': 'የዛሬ ጠቅላላ ሽያጭ (ብር)',
        'stat.orders': 'የገቡ ትዕዛዞች (Orders)',
        'overview.cat_totals': 'የእያንዳንዱ Category የእቃ ስቶክ ድምር (Category Totals)',
        'loading.categories': 'የምድቦች ስቶክ መረጃ በመጫን ላይ...',
        'loading.categories_list': 'የምድብ ዝርዝር በመጫን ላይ...',
        'products.title': 'የእቃዎች ዝርዝር እና ስቶክ መቆጣጠሪያ',
        'products.add_btn': 'አዲስ እቃ ይመዝግቡ',
        'subtab.retail': 'ችርቻሮ እቃዎች (Retail)',
        'subtab.wholesale': 'የጅምላ እቃዎች (Wholesale)',
        'th.photo': 'ፎቶ',
        'th.product_name': 'የእቃው ስም',
        'th.category': 'ምድብ (Category)',
        'th.type': 'አይነት (Type)',
        'th.price': 'ዋጋ (ETB)',
        'th.stock': 'ቀሪ ስቶክ (Stock & Unit)',
        'th.actions': 'እርምጃ (Actions)',
        'categories.title': 'የዕቃ ምድቦች ማስተዳደሪያ (Categories)',
        'categories.new_label': 'አዲስ የምድብ ስም (Category Name)',
        'categories.ph': 'ለምሳሌ: Building Materials, Stationery, Cleaning...',
        'categories.create_btn': 'ምድብ ይፍጠሩ (Create Category)',
        'categories.list_title': 'የተመዘገቡ ምድቦች',
        'categories.breakdown_title': 'በእያንዳንዱ Category ስር የተመዘገበ የእቃ ብዛት እና የቀነሱ/አነስተኛ ስቶክ እቃዎች',
        'orders.title': 'የተሸጡ እቃዎች እና ትዕዛዞች ታሪክ (Sales & Orders)',
        'th.order_id': 'Order ID',
        'th.customer': 'የደንበኛ ስም',
        'th.phone_addr': 'ስልክ / አድራሻ',
        'th.items': 'የታዘዙ እቃዎች',
        'th.payment_tx': 'የክፍያ መንገድ & Tx ID',
        'th.total_etb': 'ጠቅላላ ዋጋ (ETB)',
        'th.status': 'የክፍያ / ትዕዛዝ ሁኔታ',
        'credits.title': 'የደንበኞች የዱቤ መዝገብ እና ክፍያ መቆጣጠሪያ (Credit Ledger)',
        'credits.add_btn': 'አዲስ የዱቤ ሽያጭ ይመዝግቡ',
        'credit.customers': 'የዱቤ ደንበኞች ብዛት',
        'credit.total_given': 'ጠቅላላ የዱቤ መጠን (ETB)',
        'credit.paid': 'የተከፈለ / ቀሪ ዕዳ (ETB)',
        'credit.remaining': 'ቀሪ የዱቤ ዕዳ (ETB)',
        'th.phone_item': 'ስልክ / የተወሰደ እቃ',
        'th.total_credit': 'ጠቅላላ ዱቤ',
        'th.paid': 'የተከፈለ',
        'th.remaining': 'ቀሪ ዕዳ',
        'th.status_short': 'ሁኔታ',
        'th.record_pay': 'ክፍያ ይመዝግቡ',
        'pw.title': 'Password ይቀይሩ (Change Password)',
        'pw.current': 'የአሁኑ Password',
        'pw.new': 'አዲስ Password (ቢያንስ 6 ቁምፊ)',
        'pw.confirm': 'አዲስ Password ያረጋግጡ',
        'pw.save': 'Password ያስቀምጡ',
        'th.item': 'እቃ',
        'th.type_short': 'አይነት',
        'th.price_short': 'ዋጋ',
        'th.stock_short': 'ስቶክ',
        'prod_modal.title': 'አዲስ እቃ መመዝገቢያ',
        'prod_modal.name': 'የእቃው ስም (Product Name)',
        'prod_modal.name_ph': 'ለምሳሌ: Cement, Pen, Cable...',
        'prod_modal.category': 'ምድብ (Category)',
        'prod_modal.cat_empty': '-- መጀመሪያ ምድብ ይፍጠሩ --',
        'prod_modal.type': 'የእቃው ሽያጭ አይነት (Product Type)',
        'type.retail_opt': 'ችርቻሮ (Retail)',
        'type.wholesale_opt': 'ጅምላ (Wholesale)',
        'prod_modal.unit': 'መለኪያ (Unit / መለኪያ አሃድ)',
        'prod_modal.unit_ph': 'ለምሳሌ: pcs, kg, pack, dozen, meter...',
        'prod_modal.price': 'ዋጋ በብር (Price in ETB)',
        'prod_modal.stock': 'የስቶክ ብዛት (Stock Quantity)',
        'prod_modal.image': 'የእቃው ፎቶ (Upload Image)',
        'prod_modal.save': 'እቃውን ይመዝግቡ (Save Product)',
        'credit_modal.title': 'አዲስ የዱቤ ሽያጭ ይመዝግቡ',
        'credit_modal.name': 'የደንበኛ ሙሉ ስም',
        'credit_modal.name_ph': 'ለምሳሌ: Dawit Mekonnen',
        'credit_modal.phone': 'ስልክ ቁጥር',
        'credit_modal.item': 'የተወሰደ እቃ / ማስታወሻ',
        'credit_modal.item_ph': 'ለምሳሌ: 5 bags Cement, 2 packs A4',
        'credit_modal.total': 'ጠቅላላ የዱቤ ዋጋ (ETB)',
        'credit_modal.initial': 'በቅድሚያ የተከፈለ ገንዘብ (Optional Partial Payment - ETB)',
        'credit_modal.save': 'የዱቤ መዝገብ ያስቀምጡ',
        'pay_modal.title': 'የዱቤ ክፍያ ይመዝግቡ (ከፊል ወይም ሙሉ)',
        'pay_modal.amount': 'የተከፈለ ገንዘብ መጠን (Amount Paid - ETB)',
        'pay_modal.amount_ph': 'ለምሳሌ: 500',
        'pay_modal.method': 'የክፍያ መንገድ',
        'pay_method.cash': 'Cash (ጥሬ ገንዘብ)',
        'pay_method.bank': 'Bank Transfer',
        'pay_modal.note': 'ማስታወሻ (Optional Note)',
        'pay_modal.note_ph': 'ለምሳሌ: ከፊል ክፍያ',
        'pay_modal.save': 'ክፍያውን ይመዝግቡ',
        'breakdown.retail_stock': 'Retail ስቶክ ድምር',
        'breakdown.wholesale_stock': 'Wholesale ስቶክ ድምር',
        'breakdown.retail_low': 'Retail (<5)',
        'breakdown.wholesale_low': 'Wholesale (<5)',
        'cat.select_ph': '-- ምድብ ይምረጡ --',
        'cat.empty': 'ምንም የተመዘገበ Category የለም።',
        'cat.item_count': 'የእቃ አይነት ብዛት',
        'cat.retail_stock': 'Retail ስቶክ',
        'cat.wholesale_stock': 'Wholesale ስቶክ',
        'cat.click_details': 'ዝርዝር ለማየት ይጫኑ →',
        'cat.low_stock_label': 'የቀነሱ / Low Stock',
        'cat.stock_ok': 'በዚህ ምድብ የቀነሰ እቃ የለም (Stock OK)',
        'cat.modal_items': 'ዝርዝር እቃዎች',
        'cat.empty_items': 'በዚህ ምድብ የተመዘገበ እቃ የለም።',
        'cat.created_at': 'የተመዘገበበት',
        'prod.empty_retail': 'ምንም የችርቻሮ እቃዎች አልተመዘገቡም።',
        'prod.empty_wholesale': 'ምንም የጅምላ እቃዎች አልተመዘገቡም።',
        'order.empty': 'እስካሁን የገባ ትዕዛዝ የለም።',
        'order.guest': 'ደንበኛ',
        'order.credit_badge': 'ዱቤ / Credit',
        'order.status_updated': 'ትዕዛዝ #ORD-{id} ሁኔታ ወደ "{status}" ተቀይሯል።',
        'order.status_err': 'የክፍያ ሁኔታ ማዘመን አልተቻለም።',
        'credit.empty': 'እስካሁን የተመዘገበ የዱቤ ታሪክ የለም።',
        'credit.settled': 'Settled (ተከፍሏል)',
        'credit.due': 'Partial / Due (ቀሪ አለ)',
        'credit.settled_at': 'ተከፈለ',
        'credit.record_btn': 'ክፍያ ይመዝግቡ',
        'credit.fully_paid': 'ሙሉ ተከፍሏል',
        'credit.modal_cust': 'ደንበኛ',
        'credit.modal_rem': 'ቀሪ የዱቤ ዕዳ',
        'credit.modal_note': 'የተወሰደ እቃ / ማስታወሻ',
        'alert.pw_mismatch': 'አዲሱ Password እና ማረጋገጫው አልተመሳሰሉም።',
        'alert.pw_err': 'Password መቀየር አልተቻለም።',
        'alert.pw_ok': 'Password በተሳካ ሁኔታ ተቀይሯል! እባክዎ በአዲሱ Password እንደገና ይግቡ።',
        'alert.network': 'ከሰርቨር ጋር መገናኘት አልተቻለም።',
        'alert.need_cat': 'እባክዎ መጀመሪያ Categories ታብ ውስጥ ገብተው ምድብ ይፍጠሩ!',
        'alert.prod_ok': 'እቃው በተሳካ ሁኔታ ተመዝግቧል!',
        'alert.prod_err': 'ስህተት ተፈጥሯል: ',
        'alert.cat_ok': 'አዲስ ምድብ ተፈጥሯል!',
        'alert.cat_err': 'ምድብ መፍጠር አልተቻለም።',
        'alert.credit_exceed': 'በቅድሚያ የተከፈለው ገንዘብ ከጠቅላላ የዱቤ ዋጋ መብለጥ የለበትም።',
        'alert.credit_ok': 'የዱቤ መዝገብ በተሳካ ሁኔታ ተቀምጧል!',
        'alert.credit_err': 'የዱቤ መዝገብ ማስቀመጥ አልተቻለም።',
        'alert.pay_ok': 'ክፍያው በተሳካ ሁኔታ ተመዝግቧል! ቀሪ ዕዳ ተዘምኗል።',
        'alert.pay_err': 'ክፍያውን መመዝገብ አልተቻለም።',
        'confirm.delete_prod': 'ይህንን እቃ ማጥፋት እንደሚፈልጉ እርግጠኛ ነዎት?',
        'confirm.delete_cat': 'ይህንን ምድብ ማጥፋት እንደሚፈልጉ እርግጠኛ ነዎት?'
    }
};

function adminT(key) {
    return (ADMIN_I18N[currentAdminLang] && ADMIN_I18N[currentAdminLang][key]) || ADMIN_I18N.en[key] || key;
}
function notify(message, type = "info") {
    const el = document.getElementById("appToast");
    if (!el) return;
    el.textContent = message;
    el.className = `app-toast show ${type}`;
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => {
        el.classList.remove("show");
    }, 4500);
}

function showApiError(err, fallbackKey = "alert.network", detail = "") {
    const baseMsg = adminT(fallbackKey) || "Could not connect to server.";
    const extra = detail || err?.message || "";
    notify(extra ? `${baseMsg} (${extra})` : baseMsg, "error");
}
function escapeAdminHtml(value = '') {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function updateAdminHeaderGreeting() {
    const savedUser = (sessionStorage.getItem('adminUsername') || 'Admin').trim();
    const headerName = document.getElementById('adminHeaderName');
    if (!headerName) return;
    if (currentAdminLang === 'am') {
        headerName.textContent = `Hi 👋 ${savedUser} — እንኳን ደህና መጡ!`;
    } else {
        headerName.textContent = `Hi 👋 ${savedUser} — Welcome!`;
    }
}

function applyAdminLanguage(lang) {
    currentAdminLang = lang === 'am' ? 'am' : 'en';
    try {
        localStorage.setItem(ADMIN_LANG_STORAGE_KEY, currentAdminLang);
    } catch (_) {}
    document.documentElement.lang = currentAdminLang;

    document.querySelectorAll('.admin-lang-btn').forEach((btn) => {
        const isActive = btn.getAttribute('data-admin-lang') === currentAdminLang;
        btn.classList.toggle('active', isActive);
        btn.style.background = isActive ? '#3B1C56' : '#F8FAFC';
        btn.style.color = isActive ? '#fff' : '#3B1C56';
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        el.textContent = adminT(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        el.setAttribute('placeholder', adminT(key));
    });

    const activeTab = document.querySelector('.sidebar-menu a.active');
    const pageTitleEl = document.getElementById('pageTitle');
    if (activeTab && pageTitleEl) {
        const target = activeTab.getAttribute('data-target');
        const map = {
            overview: 'page.overview',
            products: 'page.products',
            categories: 'page.categories',
            orders: 'page.orders',
            credits: 'page.credits'
        };
        if (map[target]) pageTitleEl.textContent = adminT(map[target]);
    }

    updateAdminHeaderGreeting();
    renderOverviewTypeBreakdown();
    renderCategoriesListAndSelect();
    renderCategoryStockSummaries();

    const activeSubTab = document.querySelector('.sub-tab-btn.active');
    const currentFilter = activeSubTab ? activeSubTab.getAttribute('data-filter') : 'retail';
    filterAndRenderProducts(currentFilter);
    renderOrdersTable();
    renderCreditsTable();
}

function initAdminLanguageSwitcher() {
    let saved = 'en';
    try {
        saved = localStorage.getItem(ADMIN_LANG_STORAGE_KEY) || 'en';
    } catch (_) {}

    document.querySelectorAll('.admin-lang-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            applyAdminLanguage(btn.getAttribute('data-admin-lang'));
        });
    });

    applyAdminLanguage(saved);
}

document.addEventListener('DOMContentLoaded', () => {
    // 0. ሎጊን አድርጎ ከሆነ ብቻ እንዲገባ ማረጋገጥ (Security Guard)
    if (sessionStorage.getItem('isAdminAuthenticated') !== 'true') {
        window.location.href = 'admin-login.html';
        return;
    }

    // ቋንቋ መቀያየሪያን ማስጀመር
    initAdminLanguageSwitcher();

    // 1. Tab Switching Logic
    const tabLinks = document.querySelectorAll('.sidebar-menu .tab-link');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('pageTitle');

    tabLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            tabLinks.forEach(item => item.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            link.classList.add('active');
            const targetId = link.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            if (targetSection) targetSection.classList.add('active');

            const titleMap = {
                overview: 'page.overview',
                products: 'page.products',
                categories: 'page.categories',
                orders: 'page.orders',
                credits: 'page.credits'
            };
            if (pageTitle) {
                pageTitle.textContent = titleMap[targetId] ? adminT(titleMap[targetId]) : link.textContent.trim();
            }

            if (targetId === 'orders') {
                loadOrders();
            } else if (targetId === 'overview') {
                loadDashboardStats();
                renderCategoryStockSummaries();
                renderOverviewTypeBreakdown();
            } else if (targetId === 'categories') {
                renderCategoryStockSummaries();
            } else if (targetId === 'credits') {
                loadCredits();
            }
        });
    });

    // ገጹ ሲከፈት ሁሉንም ዳታዎች መጫን
    loadDashboardStats();
    loadCategories();
    loadProducts();
    loadOrders();
    loadCredits();
    setupProductSubTabs();
    setupCreditModalsAndForms();
    setupCategoryDetailModal();
    setupProductAndCategoryForms();
    setupAccountMenu();
});

// ==================== HELPERS ====================

function formatDateTime(value) {
    if (!value) return '-';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString(currentAdminLang === 'am' ? 'am-ET' : 'en-GB', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function setupAccountMenu() {
    updateAdminHeaderGreeting();

    const accountBtn = document.getElementById('adminAccountBtn');
    const dropdown = document.getElementById('adminAccountDropdown');
    const openChangePwBtn = document.getElementById('openChangePasswordBtn');
    const changePwModal = document.getElementById('changePasswordModal');
    const closeChangePwBtn = document.getElementById('closeChangePasswordModalBtn');
    const changePwForm = document.getElementById('changePasswordForm');
    const refreshBtn = document.getElementById('refreshDashboardBtn');
    const logoutBtn = document.getElementById('logoutMenuBtn');

   if (accountBtn && dropdown) {
        accountBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });
        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && e.target !== accountBtn) {
                dropdown.style.display = 'none';
            }
        });
    }

    if (openChangePwBtn && changePwModal) {
        openChangePwBtn.addEventListener('click', () => {
            if (dropdown) dropdown.style.display = 'none';
            changePwModal.classList.add('open');
        });
    }

    if (closeChangePwBtn && changePwModal) {
        closeChangePwBtn.addEventListener('click', () => {
            changePwModal.classList.remove('open');
        });
    }

    if (changePwModal) {
        changePwModal.addEventListener('click', (e) => {
            if (e.target === changePwModal) {
                changePwModal.classList.remove('open');
            }
        });
    }

    if (refreshBtn) {
        refreshBtn.addEventListener('click', async () => {
            if (dropdown) dropdown.style.display = 'none';
            await Promise.all([
                loadDashboardStats(),
                loadCategories(),
                loadProducts(),
                loadOrders(),
                loadCredits()
            ]);
        });
    }
}

function setupCategoryDetailModal() {
    const categoryDetailModal = document.getElementById('categoryDetailModal');
    const closeCategoryDetailBtn = document.getElementById('closeCategoryDetailModalBtn');
    if (closeCategoryDetailBtn && categoryDetailModal) {
        closeCategoryDetailBtn.addEventListener('click', () => categoryDetailModal.classList.remove('open'));
    }
    if (categoryDetailModal) {
        categoryDetailModal.addEventListener('click', (e) => {
            if (e.target === categoryDetailModal) {
                categoryDetailModal.classList.remove('open');
            }
        });
    }
}

function setupProductAndCategoryForms() {
    // Add Product Modal
    const productModal = document.getElementById('productModal');
    const openModalBtn = document.getElementById('openAddModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const addProductForm = document.getElementById('addProductForm');

    if (openModalBtn && productModal) openModalBtn.addEventListener('click', () => productModal.classList.add('open'));
    if (closeModalBtn && productModal) closeModalBtn.addEventListener('click', () => productModal.classList.remove('open'));

    if (addProductForm) {
        addProductForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const categorySelect = document.getElementById('pCategory');
            if (!categorySelect || !categorySelect.value) {
                notify(adminT('alert.need_cat'), 'error');
                return;
            }

            const formData = new FormData(addProductForm);
            const unitInput = document.getElementById('pUnit');
            if (unitInput && !unitInput.value.trim()) {
                formData.set('unit', 'pcs');
            }

            const submitBtn = addProductForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            try {
                const response = await fetch(`${API_BASE_URL}/products`, {
                    method: 'POST',
                    body: formData
                });

                if (response.ok) {
                    productModal.classList.remove('open');
                    addProductForm.reset();
                    if (unitInput) unitInput.value = 'pcs';
                    notify(adminT('alert.prod_ok'), 'success');
                    await loadProducts();
                    await loadDashboardStats();
                } else {
                    const err = await response.json().catch(() => ({}));
                    const detailText = typeof err.detail === 'string'
                        ? err.detail
                        : JSON.stringify(err.detail || `HTTP ${response.status}`);
                    notify(`${adminT('alert.prod_err')}${detailText}`, 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                showApiError(error, 'alert.network');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }
}
   // Category Creation Form
    const categoryForm = document.getElementById('categoryForm');
    const catNameInput = document.getElementById('catNameInput');

    if (categoryForm && catNameInput) {
        categoryForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const catName = catNameInput.value.trim();
            if (!catName) return;

            const submitBtn = categoryForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            try {
                const response = await fetch(`${API_BASE_URL}/categories`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: catName })
                });

                if (response.ok) {
                    catNameInput.value = '';
                    notify(adminT('alert.cat_ok'), 'success');
                    await loadCategories();
                } else {
                    const err = await response.json().catch(() => ({}));
                    notify(err.detail || adminT('alert.cat_err'), 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                showApiError(error, 'alert.network');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }


// ==================== OVERVIEW & STATS ====================

async function loadDashboardStats() {
    try {
        const res = await fetch(`${API_BASE_URL}/admin/stats`);
        if (!res.ok) return;
        const stats = await res.json();

        const totalEl = document.getElementById('totalProductsCount');
        const lowEl = document.getElementById('lowStockCount');
        const revEl = document.getElementById('totalRevenue');
        const ordEl = document.getElementById('totalOrdersCount');

        if (totalEl) totalEl.textContent = stats.total_products;
        if (lowEl) lowEl.textContent = stats.low_stock_count;
        if (revEl) revEl.textContent = `${stats.total_revenue} ETB`;
        if (ordEl) ordEl.textContent = stats.total_orders;
    } catch (e) {
        console.error('Stats error:', e);
    }
}

function renderOverviewTypeBreakdown() {
    const prodBreakdownEl = document.getElementById('productsTypeBreakdown');
    const lowBreakdownEl = document.getElementById('lowStockTypeBreakdown');

    const retailProducts = allProductsCache.filter(
        p => String(p.product_type || 'retail').trim().toLowerCase() === 'retail'
    );
    const wholesaleProducts = allProductsCache.filter(
        p => String(p.product_type || 'retail').trim().toLowerCase() === 'wholesale'
    );

    const retailStockSum = retailProducts.reduce((sum, p) => sum + (Number(p.stock_quantity) || 0), 0);
    const wholesaleStockSum = wholesaleProducts.reduce((sum, p) => sum + (Number(p.stock_quantity) || 0), 0);

    const retailLowCount = retailProducts.filter(p => (Number(p.stock_quantity) || 0) < 5).length;
    const wholesaleLowCount = wholesaleProducts.filter(p => (Number(p.stock_quantity) || 0) < 5).length;

    if (prodBreakdownEl) {
        prodBreakdownEl.innerHTML = `
            ${escapeAdminHtml(adminT('breakdown.retail_stock'))}: <strong>${retailStockSum}</strong><br>
            ${escapeAdminHtml(adminT('breakdown.wholesale_stock'))}: <strong>${wholesaleStockSum}</strong>
        `;
    }

    if (lowBreakdownEl) {
        lowBreakdownEl.innerHTML = `
            ${escapeAdminHtml(adminT('breakdown.retail_low'))}: <strong>${retailLowCount}</strong><br>
            ${escapeAdminHtml(adminT('breakdown.wholesale_low'))}: <strong>${wholesaleLowCount}</strong>
        `;
    }
}

// ==================== CATEGORIES ====================

function renderCategoriesListAndSelect() {
    const categoryListUl = document.getElementById('categoryListUl');
    const pCategorySelect = document.getElementById('pCategory');

    if (categoryListUl) categoryListUl.innerHTML = '';
    if (pCategorySelect) {
        pCategorySelect.innerHTML = `<option value="">${escapeAdminHtml(adminT('cat.select_ph'))}</option>`;
    }

    allCategoriesCache.forEach(cat => {
        if (categoryListUl) {
            const li = document.createElement('li');
            li.style.display = 'flex';
            li.style.justifyContent = 'space-between';
            li.innerHTML = `
                <span>${escapeAdminHtml(cat.name)}</span>
                <button onclick="deleteCategory(${cat.id})" style="color:red; border:none; background:none; cursor:pointer;" title="Delete">&times;</button>
            `;
            categoryListUl.appendChild(li);
        }

        if (pCategorySelect) {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            pCategorySelect.appendChild(option);
        }
    });
}

async function loadCategories() {
    try {
        const res = await fetch(`${API_BASE_URL}/categories`);
        if (!res.ok) return;
        allCategoriesCache = await res.json();

        renderCategoriesListAndSelect();
        renderCategoryStockSummaries();
    } catch (e) {
        console.error('Categories error:', e);
    }
}

function renderCategoryStockSummaries() {
    const overviewGrid = document.getElementById('overviewCategorySummaryGrid');
    const detailsGrid = document.getElementById('categoryStockDetailsGrid');
    if (!overviewGrid && !detailsGrid) return;

    const map = new Map();

    allCategoriesCache.forEach(cat => {
        map.set(String(cat.id), {
            id: cat.id,
            name: cat.name,
            productCount: 0,
            retailStock: 0,
            wholesaleStock: 0,
            lowStockItems: []
        });
    });

    allProductsCache.forEach(p => {
        const key = String(p.category_id ?? p.category_name ?? 'uncategorized');
        if (!map.has(key)) {
            map.set(key, {
                id: p.category_id,
                name: p.category_name || 'Uncategorized',
                productCount: 0,
                retailStock: 0,
                wholesaleStock: 0,
                lowStockItems: []
            });
        }
        const entry = map.get(key);
        const qty = Number(p.stock_quantity) || 0;
        const pType = String(p.product_type || 'retail').trim().toLowerCase();

        entry.productCount += 1;
        if (pType === 'wholesale') {
            entry.wholesaleStock += qty;
        } else {
            entry.retailStock += qty;
        }

        if (qty < 5) {
            entry.lowStockItems.push(`${p.name} (${qty} ${p.unit || 'pcs'})`);
        }
    });

    const entries = Array.from(map.values());

    if (overviewGrid) {
        if (entries.length === 0) {
            overviewGrid.innerHTML = `<p style="color: #64748B;">${escapeAdminHtml(adminT('cat.empty'))}</p>`;
        } else {
            overviewGrid.innerHTML = entries.map(item => `
                <div onclick="openCategoryDetailModal('${escapeAdminHtml(String(item.id))}')"
                     style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px; cursor: pointer; transition: transform 0.15s, box-shadow 0.15s;"
                     onmouseover="this.style.boxShadow='0 4px 12px rgba(59,28,86,0.12)'; this.style.transform='translateY(-2px)'"
                     onmouseout="this.style.boxShadow='none'; this.style.transform='none'">
                    <div style="font-weight: 700; color: #3B1C56; margin-bottom: 6px;">${escapeAdminHtml(item.name)}</div>
                    <div style="font-size: 13px; color: #475569;">${escapeAdminHtml(adminT('cat.item_count'))}: <strong>${item.productCount}</strong></div>
                    <div style="font-size: 13px; color: #3B1C56; font-weight: 600; margin-top: 4px;">${escapeAdminHtml(adminT('cat.retail_stock'))}: <strong>${item.retailStock}</strong></div>
                    <div style="font-size: 13px; color: #CA8A04; font-weight: 600; margin-top: 2px;">${escapeAdminHtml(adminT('cat.wholesale_stock'))}: <strong>${item.wholesaleStock}</strong></div>
                    <div style="font-size: 12px; color: #64748B; margin-top: 8px;">${escapeAdminHtml(adminT('cat.click_details'))}</div>
                </div>
            `).join('');
        }
    }

    if (detailsGrid) {
        if (entries.length === 0) {
            detailsGrid.innerHTML = `<p style="color: #64748B;">${escapeAdminHtml(adminT('cat.empty'))}</p>`;
        } else {
            detailsGrid.innerHTML = entries.map(item => {
                const lowHtml = item.lowStockItems.length > 0
                    ? `<div style="margin-top: 8px; padding: 8px; background: #FEF3C7; border-radius: 6px; font-size: 12px; color: #92400E;">
                         <strong>${escapeAdminHtml(adminT('cat.low_stock_label'))} (${item.lowStockItems.length}):</strong><br>
                         ${escapeAdminHtml(item.lowStockItems.join(', '))}
                       </div>`
                    : `<div style="margin-top: 8px; font-size: 12px; color: #15803D;">${escapeAdminHtml(adminT('cat.stock_ok'))}</div>`;

                return `
                    <div onclick="openCategoryDetailModal('${escapeAdminHtml(String(item.id))}')"
                         style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 14px; cursor: pointer;">
                        <div style="font-weight: 700; color: #3B1C56; font-size: 15px;">${escapeAdminHtml(item.name)}</div>
                        <div style="font-size: 13px; color: #334155; margin-top: 6px;">${escapeAdminHtml(adminT('stat.total_products'))}: <strong>${item.productCount}</strong></div>
                        <div style="font-size: 13px; color: #3B1C56; font-weight: 600; margin-top: 2px;">${escapeAdminHtml(adminT('cat.retail_stock'))}: <strong>${item.retailStock}</strong></div>
                        <div style="font-size: 13px; color: #CA8A04; font-weight: 600; margin-top: 2px;">${escapeAdminHtml(adminT('cat.wholesale_stock'))}: <strong>${item.wholesaleStock}</strong></div>
                        ${lowHtml}
                    </div>
                `;
            }).join('');
        }
    }
}

function openCategoryDetailModal(categoryKey) {
    const modal = document.getElementById('categoryDetailModal');
    const titleEl = document.getElementById('categoryDetailTitle');
    const summaryEl = document.getElementById('categoryDetailSummary');
    const tbody = document.getElementById('categoryDetailTableBody');
    if (!modal || !tbody) return;

    const matchedProducts = allProductsCache.filter(p => {
        const key = String(p.category_id ?? p.category_name ?? 'uncategorized');
        return key === String(categoryKey);
    });

    const catObj = allCategoriesCache.find(c => String(c.id) === String(categoryKey));
    const catName = catObj ? catObj.name : (matchedProducts[0]?.category_name || 'Category');

    const retailCount = matchedProducts.filter(p => String(p.product_type || 'retail').trim().toLowerCase() === 'retail').length;
    const wholesaleCount = matchedProducts.filter(p => String(p.product_type || 'retail').trim().toLowerCase() === 'wholesale').length;

    if (titleEl) titleEl.textContent = `${catName} — ${adminT('cat.modal_items')}`;
    if (summaryEl) {
        summaryEl.innerHTML = `${escapeAdminHtml(adminT('stat.total_products'))}: <strong>${matchedProducts.length}</strong> | ${escapeAdminHtml(adminT('type.retail_opt'))}: <strong>${retailCount}</strong> | ${escapeAdminHtml(adminT('type.wholesale_opt'))}: <strong>${wholesaleCount}</strong>`;
    }

    if (matchedProducts.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="padding: 16px; text-align: center; color: #64748B;">${escapeAdminHtml(adminT('cat.empty_items'))}</td></tr>`;
    } else {
        tbody.innerHTML = matchedProducts.map(p => {
            const pType = String(p.product_type || 'retail').trim().toLowerCase();
            const isLow = (Number(p.stock_quantity) || 0) < 5;
            return `
                <tr style="border-bottom: 1px solid #E2E8F0;">
                    <td style="padding: 10px; font-weight: 600;">${escapeAdminHtml(p.name)}<br><small style="color:#64748B; font-weight:400;">${escapeAdminHtml(formatDateTime(p.created_at))}</small></td>
                    <td style="padding: 10px; color: ${pType === 'wholesale' ? '#CA8A04' : '#3B1C56'};">${escapeAdminHtml(pType === 'wholesale' ? adminT('type.wholesale_opt') : adminT('type.retail_opt'))}</td>
                    <td style="padding: 10px;">${escapeAdminHtml(p.price)} ETB / ${escapeAdminHtml(p.unit || 'pcs')}</td>
                    <td style="padding: 10px; font-weight: 700; color: ${isLow ? '#DC2626' : '#15803D'};">${escapeAdminHtml(p.stock_quantity)} ${escapeAdminHtml(p.unit || 'pcs')}</td>
                </tr>
            `;
        }).join('');
    }

    modal.classList.add('open');
}

// ==================== PRODUCTS ====================

async function loadProducts() {
    try {
        const res = await fetch(`${API_BASE_URL}/products`);
        if (!res.ok) return;
        allProductsCache = await res.json();

        const activeSubTab = document.querySelector('.sub-tab-btn.active');
        const currentFilter = activeSubTab ? activeSubTab.getAttribute('data-filter') : 'retail';
        filterAndRenderProducts(currentFilter);
        renderCategoryStockSummaries();
        renderOverviewTypeBreakdown();
    } catch (e) {
        console.error('Products error:', e);
    }
}

function setupProductSubTabs() {
    const subTabBtns = document.querySelectorAll('.sub-tab-btn');
    subTabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            subTabBtns.forEach(b => {
                b.style.background = '#F4F6F9';
                b.style.color = '#3B1C56';
                b.style.border = '1px solid #3B1C56';
                b.classList.remove('active');
            });
            btn.style.background = '#3B1C56';
            btn.style.color = 'white';
            btn.style.border = 'none';
            btn.classList.add('active');

            filterAndRenderProducts(btn.getAttribute('data-filter'));
        });
    });
}

function filterAndRenderProducts(type) {
    const tbody = document.getElementById('productTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const filtered = allProductsCache.filter(p => {
        const pType = p.product_type ? String(p.product_type).trim().toLowerCase() : 'retail';
        return pType === type;
    });

    if (filtered.length === 0) {
        const emptyMsg = type === 'retail' ? adminT('prod.empty_retail') : adminT('prod.empty_wholesale');
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #64748B; padding: 20px;">${escapeAdminHtml(emptyMsg)}</td></tr>`;
        return;
    }

    filtered.forEach(p => {
        const unitLabel = p.unit || 'pcs';
        const isWholesale = String(p.product_type || '').trim().toLowerCase() === 'wholesale';
        const imgSrc = p.image_url
            ? (/^https?:\/\//i.test(p.image_url) ? p.image_url : `${SERVER_URL}${p.image_url}`)
            : '';
        const imgHtml = imgSrc
            ? `<img src="${escapeAdminHtml(imgSrc)}" alt="${escapeAdminHtml(p.name)}" style="width:45px; height:45px; object-fit:cover; border-radius:6px;">`
            : `<div class="table-img-placeholder"><i class="fa-solid fa-box"></i></div>`;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${imgHtml}</td>
            <td><strong>${escapeAdminHtml(p.name)}</strong><br><small style="color:#64748B;">${escapeAdminHtml(formatDateTime(p.created_at))}</small></td>
            <td>${escapeAdminHtml(p.category_name)}</td>
            <td><span style="font-weight: 600; color: ${isWholesale ? '#CA8A04' : '#3B1C56'};">${escapeAdminHtml(isWholesale ? adminT('type.wholesale_opt') : adminT('type.retail_opt'))}</span></td>
            <td>${escapeAdminHtml(p.price)} ETB <small style="color:#64748B;">/ ${escapeAdminHtml(unitLabel)}</small></td>
            <td><span class="stock-badge ${p.stock_quantity < 5 ? 'low' : 'normal'}">${escapeAdminHtml(p.stock_quantity)} ${escapeAdminHtml(unitLabel)}</span></td>
            <td>
                <button class="btn-icon delete" title="Delete" onclick="deleteProduct(${p.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ==================== ORDERS ====================

function renderOrdersTable() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    if (!allOrdersCache || allOrdersCache.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #64748B; padding: 20px;">${escapeAdminHtml(adminT('order.empty'))}</td></tr>`;
        return;
    }

   allOrdersCache.forEach(o => {
        const isCredit = (o.payment_method || '').toLowerCase().includes('credit') || o.status === 'Credit';
        const txInfo = o.transaction_id ? `<br><small style="color:#475569;">Tx ID: <strong>${escapeAdminHtml(o.transaction_id)}</strong></small>` : '';
        const addrInfo = o.address ? `<br><small style="color:#64748B;">${escapeAdminHtml(o.address)}</small>` : '';
        const paymentDisplay = isCredit
            ? `<span style="background:#FEF3C7; color:#92400E; padding:3px 8px; border-radius:6px; font-weight:700; font-size:12px;">${escapeAdminHtml(adminT('order.credit_badge'))}</span>`
            : `<span>${escapeAdminHtml(o.payment_method || '-')}</span>`;

        const row = document.createElement('tr');
        if (isCredit) row.style.background = '#FFFBEB';

        row.innerHTML = `
            <td><strong>#ORD-${escapeAdminHtml(o.id)}</strong><br><small style="color:#64748B;">${escapeAdminHtml(formatDateTime(o.created_at))}</small></td>
            <td>${escapeAdminHtml(o.customer_name || adminT('order.guest'))}</td>
            <td>${escapeAdminHtml(o.customer_phone || '-')}${addrInfo}</td>
            <td>${escapeAdminHtml(o.items_summary || '-')}</td>
            <td>${paymentDisplay}${txInfo}</td>
            <td>${escapeAdminHtml(o.total_amount)} ETB</td>
            <td>
                <select onchange="updateOrderStatus(${o.id}, this.value)" style="padding: 6px 8px; border-radius: 6px; border: 1px solid #CBD5E1; font-weight: 600;">
                    <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Credit" ${o.status === 'Credit' ? 'selected' : ''}>Credit (ዱቤ)</option>
                    <option value="Paid" ${o.status === 'Paid' ? 'selected' : ''}>Paid</option>
                    <option value="Delivered" ${o.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                    <option value="Returned" ${o.status === 'Returned' ? 'selected' : ''}>Returned</option>
                    <option value="Cancelled" ${o.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                </select>
            </td>
        `;
        tbody.appendChild(row);
    });
}

async function loadOrders() {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) return;

    try {
        const res = await fetch(`${API_BASE_URL}/orders`);
        if (!res.ok) return;
        allOrdersCache = await res.json();
        renderOrdersTable();
    } catch (e) {
        console.error('Orders error:', e);
    }
}

async function updateOrderStatus(orderId, newStatus) {
    try {
        const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status?status=${encodeURIComponent(newStatus)}`, {
            method: 'PATCH'
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            notify(data.detail || adminT('order.status_err'), 'error');
            await loadOrders();
            return;
        }

        const targetOrder = allOrdersCache.find(ord => ord.id === orderId);
        if (newStatus === 'Credit' && targetOrder) {
            const alreadyInCredits = allCreditsCache.some(c =>
                c.customer_name === (targetOrder.customer_name || '') &&
                Number(c.total_amount) === Number(targetOrder.total_amount) &&
                (c.items_note || '').includes(targetOrder.items_summary || '')
            );

            if (!alreadyInCredits) {
                await fetch(`${API_BASE_URL}/credits`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        customer_name: targetOrder.customer_name || adminT('order.guest'),
                        phone: targetOrder.customer_phone || '-',
                        items_note: `${targetOrder.items_summary || 'Order #' + orderId}${targetOrder.address ? ' - ' + targetOrder.address : ''}`,
                        total_amount: Number(targetOrder.total_amount || 0),
                        paid_amount: 0
                    })
                });
            }
        }

        await loadOrders();
        await loadProducts();
        await loadCredits();
        await loadDashboardStats();
        const msg = adminT('order.status_updated')
            .replace('{id}', String(orderId))
            .replace('{status}', String(newStatus));
        notify(msg, 'success');
    } catch (e) {
        console.error('Order status update error:', e);
        showApiError(e, 'order.status_err');
        await loadOrders();
    }
}

// ==================== ዱቤ / CREDIT LOGIC ====================

function setupCreditModalsAndForms() {
    const addCreditModal = document.getElementById('addCreditModal');
    const openAddCreditBtn = document.getElementById('openAddCreditModalBtn');
    const closeAddCreditBtn = document.getElementById('closeAddCreditModalBtn');
    const addCreditForm = document.getElementById('addCreditForm');

    const payCreditModal = document.getElementById('payCreditModal');
    const closePayCreditBtn = document.getElementById('closePayCreditModalBtn');
    const payCreditForm = document.getElementById('payCreditForm');

    if (openAddCreditBtn && addCreditModal) {
        openAddCreditBtn.addEventListener('click', () => addCreditModal.classList.add('open'));
    }
    if (closeAddCreditBtn && addCreditModal) {
        closeAddCreditBtn.addEventListener('click', () => addCreditModal.classList.remove('open'));
    }
    if (closePayCreditBtn && payCreditModal) {
        closePayCreditBtn.addEventListener('click', () => payCreditModal.classList.remove('open'));
    }

    if (addCreditForm) {
        addCreditForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const totalAmount = parseFloat(document.getElementById('creditTotalAmount').value);
            const initialPaid = parseFloat(document.getElementById('creditInitialPaid').value || 0);

            if (initialPaid > totalAmount) {
                notify(adminT('alert.credit_exceed'), 'error');
                return;
            }

            const payload = {
                customer_name: document.getElementById('creditCustName').value.trim(),
                phone: document.getElementById('creditCustPhone').value.trim(),
                items_note: document.getElementById('creditItemNote').value.trim(),
                total_amount: totalAmount,
                paid_amount: initialPaid
            };

            const submitBtn = addCreditForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            try {
                const res = await fetch(`${API_BASE_URL}/credits`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (res.ok) {
                    addCreditModal.classList.remove('open');
                    addCreditForm.reset();
                    notify(adminT('alert.credit_ok'), 'success');
                    await loadCredits();
                } else {
                    const err = await res.json().catch(() => ({}));
                    notify(err.detail || adminT('alert.credit_err'), 'error');
                }
            } catch (err) {
                console.error('Add credit error:', err);
                showApiError(err, 'alert.network');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    if (payCreditForm) {
        payCreditForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const creditId = document.getElementById('payCreditId').value;
            const amountPaid = parseFloat(document.getElementById('payCreditAmount').value);
            const method = document.getElementById('payCreditMethod').value;
            const note = document.getElementById('payCreditNote').value.trim();

            const submitBtn = payCreditForm.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.disabled = true;

            try {
                const res = await fetch(`${API_BASE_URL}/credits/${creditId}/pay`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        amount: amountPaid,
                        payment_method: method,
                        note: note
                    })
                });

                if (res.ok) {
                    payCreditModal.classList.remove('open');
                    payCreditForm.reset();
                    notify(adminT('alert.pay_ok'), 'success');
                    await loadCredits();
                    await loadDashboardStats();
                } else {
                    const err = await res.json().catch(() => ({}));
                    notify(err.detail || adminT('alert.pay_err'), 'error');
                }
            } catch (err) {
                console.error('Pay credit error:', err);
                showApiError(err, 'alert.network');
            } finally {
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }
}

function renderCreditsTable() {
    const tbody = document.getElementById('creditsTableBody');
    if (!tbody) return;

    let totalGiven = 0;
    let totalPaid = 0;
    let totalRemaining = 0;

    tbody.innerHTML = '';

    if (!allCreditsCache || allCreditsCache.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #64748B; padding: 20px;">${escapeAdminHtml(adminT('credit.empty'))}</td></tr>`;
    } else {
        allCreditsCache.forEach(c => {
            const given = Number(c.total_amount || 0);
            const paid = Number(c.paid_amount || 0);
            const remaining = Math.max(0, given - paid);

            totalGiven += given;
            totalPaid += paid;
            totalRemaining += remaining;

            const isSettled = remaining <= 0;
            const statusBadge = isSettled
                ? `<span style="background:#DCFCE7; color:#166534; padding:4px 8px; border-radius:6px; font-weight:600; font-size:12px;">${escapeAdminHtml(adminT('credit.settled'))}</span>`
                : `<span style="background:#FEF3C7; color:#92400E; padding:4px 8px; border-radius:6px; font-weight:600; font-size:12px;">${escapeAdminHtml(adminT('credit.due'))}</span>`;

            const settledTimeHtml = isSettled && c.settled_at
                ? `<br><small style="color:#166534;">${escapeAdminHtml(adminT('credit.settled_at'))}: ${escapeAdminHtml(formatDateTime(c.settled_at))}</small>`
                : '';

            const row = document.createElement('tr');
            row.innerHTML = `
                <td><strong>${escapeAdminHtml(c.customer_name)}</strong><br><small style="color:#64748B;">${escapeAdminHtml(formatDateTime(c.created_at))}</small>${settledTimeHtml}</td>
                <td>${escapeAdminHtml(c.phone || '-')}<br><small style="color:#64748B;">${escapeAdminHtml(c.items_note || '-')}</small></td>
                <td>${given.toFixed(2)} ETB</td>
                <td style="color:#15803D; font-weight:600;">${paid.toFixed(2)} ETB</td>
                <td style="color:${isSettled ? '#15803D' : '#DC2626'}; font-weight:700;">${remaining.toFixed(2)} ETB</td>
                <td>${statusBadge}</td>
                <td>
                    ${!isSettled
                        ? `<button type="button" onclick="openPayCreditModal(${c.id})" style="background:#3B1C56; color:white; border:none; padding:6px 10px; border-radius:6px; cursor:pointer; font-size:12px; font-weight:600;">
                            <i class="fa-solid fa-coins"></i> ${escapeAdminHtml(adminT('credit.record_btn'))}
                           </button>`
                        : `<span style="color:#64748B; font-size:12px;">${escapeAdminHtml(adminT('credit.fully_paid'))}</span>`
                    }
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    const countEl = document.getElementById('creditCustomersCount');
    const givenEl = document.getElementById('totalCreditGiven');
    const paidEl = document.getElementById('totalCreditPaid');
    const remEl = document.getElementById('totalCreditRemaining');

    if (countEl) countEl.textContent = allCreditsCache.length;
    if (givenEl) givenEl.textContent = `${totalGiven.toFixed(2)} ETB`;
    if (paidEl) paidEl.textContent = `${totalPaid.toFixed(2)} ETB`;
    if (remEl) remEl.textContent = `${totalRemaining.toFixed(2)} ETB`;
}

async function loadCredits() {
    const tbody = document.getElementById('creditsTableBody');
    if (!tbody) return;

    try {
        const res = await fetch(`${API_BASE_URL}/credits`);
        if (!res.ok) return;
        allCreditsCache = await res.json();
        renderCreditsTable();
    } catch (e) {
        console.error('Credits error:', e);
    }
}

function openPayCreditModal(creditId) {
    const credit = allCreditsCache.find(item => item.id === creditId);
    if (!credit) return;

    const given = Number(credit.total_amount || 0);
    const paid = Number(credit.paid_amount || 0);
    const remaining = Math.max(0, given - paid);

    document.getElementById('payCreditId').value = credit.id;
    document.getElementById('payCreditCustomerInfo').textContent = `${adminT('credit.modal_cust')}: ${credit.customer_name} (${credit.phone || '-'})`;
    document.getElementById('payCreditRemainingInfo').textContent = `${adminT('credit.modal_rem')}: ${remaining.toFixed(2)} ETB`;

    const historyBox = document.getElementById('creditHistoryBox');
    if (historyBox) {
        if (credit.items_note) {
            historyBox.style.display = 'block';
            historyBox.innerHTML = `<strong>${escapeAdminHtml(adminT('credit.modal_note'))}:</strong> ${escapeAdminHtml(credit.items_note)}`;
        } else {
            historyBox.style.display = 'none';
            historyBox.innerHTML = '';
        }
    }

    const amountInput = document.getElementById('payCreditAmount');
    if (amountInput) {
        amountInput.max = remaining.toFixed(2);
        amountInput.value = '';
    }

    const payModal = document.getElementById('payCreditModal');
    if (payModal) payModal.classList.add('open');
}

// ==================== DELETE & LOGOUT ====================

async function deleteProduct(id) {
    if (!confirm(adminT('confirm.delete_prod'))) return;
    const res = await fetch(`${API_BASE_URL}/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
        await loadProducts();
        await loadDashboardStats();
        notify('Item deleted.', 'success');
    } else {
        const err = await res.json().catch(() => ({}));
        notify(err.detail || 'Could not delete item.', 'error');
    }
}

async function deleteCategory(id) {
    if (!confirm(adminT('confirm.delete_cat'))) return;
    const res = await fetch(`${API_BASE_URL}/categories/${id}`, { method: 'DELETE' });
    if (res.ok) {
        await loadCategories();
        notify('Category deleted.', 'success');
    } else {
        const err = await res.json().catch(() => ({}));
        notify(err.detail || 'Could not delete category.', 'error');
    }
}

function adminLogout() {
    sessionStorage.removeItem('isAdminAuthenticated');
    sessionStorage.removeItem('adminUsername');
    window.location.href = 'admin-login.html';
}