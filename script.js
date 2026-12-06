const products=[
{id:1,name:"سماعة لاسلكية",category:"إلكترونيات",price:650,img:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85", variations: ['أسود', 'أبيض']},
{id:2,name:"ساعة يد أنيقة",category:"موضة وإكسسوارات",price:890,img:"https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=700&q=85", variations: ['ذهبي', 'فضي']},
{id:3,name:"مصباح ديكور",category:"منزل ومطبخ",price:420,img:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=85", variations: ['خشبي', 'أبيض']},
{id:4,name:"حقيبة يومية",category:"موضة وإكسسوارات",price:720,img:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=85", variations: ['أسود', 'بني']},
{id:5,name:"كوب حراري",category:"منزل ومطبخ",price:280,img:"https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=700&q=85", variations: ['أحمر', 'أزرق']},
{id:6,name:"نظارة شمسية",category:"موضة وإكسسوارات",price:540,img:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=85", variations: ['أسود', 'بني']},
{id:7,name:"عطر يومي",category:"عناية وجمال",price:780,img:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=700&q=85", variations: ['50 مل', '100 مل']},
{id:8,name:"سماعة رأس",category:"إلكترونيات",price:1150,img:"https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=85", variations: ['أسود', 'أزرق']}
];
// عدّل رقم واتساب هنا بصيغة دولية بدون + أو مسافات، مثال مصر: 2010XXXXXXXX
const WHATSAPP_NUMBER="201206732030";
let cart=JSON.parse(localStorage.getItem("lavora_cart")||"[]"),
    wishlist=JSON.parse(localStorage.getItem("lavora_wishlist")||"[]"),
    ratings=JSON.parse(localStorage.getItem("lavora_ratings")||"{}"),
    active="الكل";
const grid=document.getElementById("productGrid"),
  count=document.getElementById("cartCount"),
  wishlistButton = document.getElementById('wishlistToggle'),
  drawer=document.getElementById("cartDrawer"),
  overlay=document.getElementById("overlay"),
  body=document.body;

const modalOverlay=document.createElement('div');
modalOverlay.className='qv-overlay';
body.appendChild(modalOverlay);

// Quick View Modal
const quickViewModal=document.createElement('div');
quickViewModal.className='quick-view';
quickViewModal.setAttribute('role','dialog');
quickViewModal.setAttribute('aria-modal','true');
body.appendChild(quickViewModal);

function openQuickView(product) {
  modalOverlay.classList.add('show');
  quickViewModal.classList.add('show');
  const isInWishlist = wishlist.some(item => item.id === product.id);
  const rating = ratings[product.id] || 0;
  quickViewModal.innerHTML=`
    <button class="qv-close" aria-label="إغلاق">×</button>
    <div class="qv-body">
      <div class="qv-media"><img src="${product.img}" alt="${product.name}"></div>
      <div class="qv-info">
        <span class="qv-cat">${product.category}</span>
        <h3 class="qv-title">${product.name}</h3>
        <div class="qv-stars">
          ${Array.from({length: 5}, (_, i) => i < rating ? '★' : '☆').join('')}
          <span>${rating > 0 ? `${rating}/5` : 'لم يُقيَّم بعد'}</span>
        </div>
        <p class="qv-price">${money(product.price)}</p>
        <div class="qv-variation">
          <label for="qvVariation">الخيار</label>
          <select id="qvVariation">
            ${product.variations.map(v => `<option value="${v}">${v}</option>`).join('')}
          </select>
        </div>
        <div class="qv-actions">
          <button class="primary-btn qv-add">أضف للسلة</button>
          <button class="qv-wish ${isInWishlist ? 'active' : ''}" aria-label="إضافة للمفضلة">♡</button>
        </div>
        <div class="qv-rate">
          <span>قيّم المنتج</span>
          <div class="qv-rate-stars">
            ${[1,2,3,4,5].map(n => `<button data-rate="${n}" class="${n <= rating ? 'on' : ''}" aria-label="${n} نجوم">★</button>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;

  quickViewModal.querySelector('.qv-close').onclick = closeQuickView;
  quickViewModal.querySelector('.qv-add').onclick = () => {
    addToCart(product.id, quickViewModal.querySelector('#qvVariation').value);
    closeQuickView();
    openCart();
  };
  quickViewModal.querySelector('.qv-wish').onclick = () => {
    toggleWishlist(product.id);
    openQuickView(product);
  };
  quickViewModal.querySelectorAll('[data-rate]').forEach(btn => {
    btn.onclick = () => {
      ratings[product.id] = +btn.dataset.rate;
      localStorage.setItem('lavora_ratings', JSON.stringify(ratings));
      openQuickView(product);
    };
  });

  displayRelatedProducts(product);
}

function closeQuickView() {
  modalOverlay.classList.remove('show');
  quickViewModal.classList.remove('show');
}

// Checkout Modal
const checkoutModal=document.createElement('div');
checkoutModal.className='quick-view';
checkoutModal.setAttribute('role','dialog');
checkoutModal.setAttribute('aria-modal','true');
body.appendChild(checkoutModal);

const GOVERNORATES = [
  { name: 'القاهرة', fee: 40 },
  { name: 'الجيزة', fee: 40 },
  { name: 'الإسكندرية', fee: 50 },
  { name: 'القليوبية', fee: 45 },
  { name: 'الشرقية', fee: 60 },
  { name: 'الدقهلية', fee: 60 },
  { name: 'البحيرة', fee: 60 },
  { name: 'المنوفية', fee: 55 },
  { name: 'الغربية', fee: 55 },
  { name: 'باقي المحافظات', fee: 70 }
];

function openCheckout() {
  if (cart.length === 0) {
    toast("السلة فاضية");
    return;
  }
  closeCart();
  modalOverlay.classList.add('show');
  checkoutModal.classList.add('show');

  const subtotal = cart.reduce((s, x) => s + x.price * x.qty, 0);
  let shippingFee = GOVERNORATES[0].fee;

  const renderCheckoutContent = () => {
    const total = subtotal + shippingFee;
    checkoutModal.innerHTML = `
      <button class="qv-close" aria-label="إغلاق">×</button>
      <div class="checkout-container">
        <h2 style="margin-top:0; border-bottom:2px solid var(--gold); padding-bottom:10px">إتمام الطلب الشامل</h2>
        <div class="checkout-grid">
          <form id="checkoutForm" class="checkout-form">
            <h4>1. البيانات الشخصية والعنوان</h4>
            <div class="form-group">
              <label>الاسم بالكامل *</label>
              <input type="text" id="custName" required placeholder="مثال: أحمد محمد">
            </div>
            <div class="form-group">
              <label>رقم الهاتف التواصل *</label>
              <input type="tel" id="custPhone" required placeholder="01XXXXXXXXX" pattern="[0-9]{11}">
            </div>
            <div class="form-group">
              <label>المحافظة *</label>
              <select id="custGov" required>
                ${GOVERNORATES.map(g => `<option value="${g.name}" ${g.fee === shippingFee ? 'selected' : ''}>${g.name} (${g.fee} ج.م شحن)</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>العنوان التفصيلي (المنطقة / الشارع / المبنى) *</label>
              <input type="text" id="custAddress" required placeholder="مثال: مدينة نصر، شارع الطيران، عمارة 12">
            </div>

            <h4 style="margin-top:20px">2. طريقة الدفع</h4>
            <div class="payment-options">
              <label class="pay-option">
                <input type="radio" name="payMethod" value="COD" checked>
                <span>💵 الدفع عند الاستلام (Cash on Delivery)</span>
              </label>
              <label class="pay-option">
                <input type="radio" name="payMethod" value="VF">
                <span>📱 محفظة إلكترونية (فودافون كاش / إنستا باي)</span>
              </label>
            </div>

            <div class="form-group" style="margin-top:15px">
              <label>ملاحظات إضافية للطلب (اختياري)</label>
              <textarea id="custNotes" rows="2" placeholder="أي تعليمات خاصة للتوصيل..."></textarea>
            </div>

            <button type="submit" class="primary-btn full" style="margin-top:20px; font-size:16px">تأكيد وإرسال الطلب ➔</button>
          </form>

          <div class="checkout-summary">
            <h4>ملخص المشتريات</h4>
            <div class="summary-items">
              ${cart.map(x => `
                <div class="summary-item">
                  <span>${x.name} ${x.variation ? `(${x.variation})` : ''} × ${x.qty}</span>
                  <b>${money(x.price * x.qty)}</b>
                </div>
              `).join('')}
            </div>
            <hr style="border:0; border-top:1px solid var(--border); margin:15px 0">
            <div class="summary-line">
              <span>المجموع الفرعي:</span>
              <b>${money(subtotal)}</b>
            </div>
            <div class="summary-line">
              <span>مصاريف الشحن:</span>
              <b id="shipFeeVal">${money(shippingFee)}</b>
            </div>
            <div class="summary-line total-line">
              <span>الإجمالي النهائي:</span>
              <b id="finalTotalVal" style="color:var(--gold); font-size:18px">${money(total)}</b>
            </div>
          </div>
        </div>
      </div>
    `;

    checkoutModal.querySelector('.qv-close').onclick = closeCheckout;

    const govSelect = checkoutModal.querySelector('#custGov');
    govSelect.onchange = (e) => {
      const selectedGov = GOVERNORATES.find(g => g.name === e.target.value);
      if (selectedGov) {
        shippingFee = selectedGov.fee;
        checkoutModal.querySelector('#shipFeeVal').textContent = money(shippingFee);
        checkoutModal.querySelector('#finalTotalVal').textContent = money(subtotal + shippingFee);
      }
    };

    checkoutModal.querySelector('#checkoutForm').onsubmit = (e) => {
      e.preventDefault();
      const orderData = {
        id: 'LVR-' + Math.floor(100000 + Math.random() * 900000),
        date: new Date().toLocaleString('ar-EG'),
        name: checkoutModal.querySelector('#custName').value,
        phone: checkoutModal.querySelector('#custPhone').value,
        gov: checkoutModal.querySelector('#custGov').value,
        address: checkoutModal.querySelector('#custAddress').value,
        payMethod: checkoutModal.querySelector('input[name="payMethod"]:checked').value === 'COD' ? 'الدفع عند الاستلام' : 'محفظة إلكترونية',
        notes: checkoutModal.querySelector('#custNotes').value,
        items: [...cart],
        subtotal: subtotal,
        shippingFee: shippingFee,
        total: subtotal + shippingFee
      };

      // Save order to history
      const savedOrders = JSON.parse(localStorage.getItem('lavora_orders') || '[]');
      savedOrders.unshift(orderData);
      localStorage.setItem('lavora_orders', JSON.stringify(savedOrders));

      // Clear cart
      cart = [];
      save();
      renderCart();

      // Show confirmation screen
      showOrderSuccess(orderData);
    };
  };

  renderCheckoutContent();
}

function showOrderSuccess(order) {
  checkoutModal.innerHTML = `
    <button class="qv-close" aria-label="إغلاق">×</button>
    <div style="text-align:center; padding:20px 10px">
      <div style="font-size:50px; color:#2e7d32; margin-bottom:10px">🎉</div>
      <h2 style="margin:0 0 10px; color:var(--ink)">تم تأكيد طلبك بنجاح!</h2>
      <p style="color:var(--muted); font-size:14px">شكراً لتسوقك مع lavora-shop. رقم الطلب الخاص بك هو:</p>
      <div style="background:var(--cream); padding:10px 20px; display:inline-block; font-size:20px; font-weight:800; color:var(--gold); border-radius:6px; margin:15px 0">
        ${order.id}
      </div>

      <div style="background:var(--paper); border:1px solid var(--border); padding:15px; border-radius:8px; text-align:right; margin:20px 0; font-size:13px">
        <b>تفاصيل الشحن والتوصيل:</b>
        <p style="margin:5px 0"><b>الاسم:</b> ${order.name}</p>
        <p style="margin:5px 0"><b>الهاتف:</b> ${order.phone}</p>
        <p style="margin:5px 0"><b>العنوان:</b> ${order.gov} - ${order.address}</p>
        <p style="margin:5px 0"><b>طريقة الدفع:</b> ${order.payMethod}</p>
        <p style="margin:5px 0; color:var(--gold); font-size:15px"><b>الإجمالي المستحق:</b> ${money(order.total)}</p>
      </div>

      <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap">
        <button class="primary-btn" onclick="window.print()" style="background:var(--ink); color:white">🖨️ طباعة الفاتورة</button>
        <button class="primary-btn" onclick="sendOrderWhatsapp('${order.id}')" style="background:#25D366; color:white">📱 إرسال نسخة عبر الواتساب</button>
        <button class="primary-btn" onclick="closeCheckout()">متابعة التسوق</button>
      </div>
    </div>
  `;
  checkoutModal.querySelector('.qv-close').onclick = closeCheckout;
}

function sendOrderWhatsapp(orderId) {
  const savedOrders = JSON.parse(localStorage.getItem('lavora_orders') || '[]');
  const order = savedOrders.find(o => o.id === orderId);
  if (!order) return;
  const itemsText = order.items.map(x => `- ${x.name} (${x.variation||''}) × ${x.qty}`).join('%0A');
  const msg = `مرحباً، تم إنشاء الطلب برقم *${order.id}*%0A*الاسم:* ${order.name}%0A*الهاتف:* ${order.phone}%0A*العنوان:* ${order.gov} - ${order.address}%0A*المنتجات:*%0A${itemsText}%0A*الإجمالي:* ${money(order.total)}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
}



function closeCheckout() {
  modalOverlay.classList.remove('show');
  checkoutModal.classList.remove('show');
}

modalOverlay.addEventListener('click', () => {
  closeQuickView();
  closeCheckout();
});

function rateProduct(productId, rating) {
  ratings[productId] = rating;
  localStorage.setItem('lavora_ratings', JSON.stringify(ratings));
}

const money=n=>new Intl.NumberFormat("ar-EG").format(n)+" ج.م";

function renderProducts(){const q=document.getElementById("searchInput").value.trim().toLowerCase();const shown=products.filter(p=>(active==="الكل"||p.category===active)&&(p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)));grid.innerHTML=shown.map(p=>{
    const isInWishlist = wishlist.some(item => item.id === p.id);
    return `<article class="product-card"><div class="product-image"><img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.display='none';this.parentElement.innerHTML='<span>لavora SHOP</span>'"></div><div class="product-category">${p.category}</div><h3>${p.name}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><div><button class="add-btn" data-add="${p.id}" aria-label="أضف ${p.name} للسلة">+</button><button class="wishlist-btn" data-wishlist="${p.id}" aria-label="إضافة ${p.name} للمفضلة" style="color: ${isInWishlist ? '#ff69b4' : '#333'}">♡</button></div></div></article>`;
  }).join("")||"<p>مفيش منتجات مطابقة لبحثك حاليًا.</p>";}

function save(){localStorage.setItem("lavora_cart",JSON.stringify(cart));renderCart();}

function cartKey(x){return `${x.id}|${x.variation||''}`;}

function renderCart(){
  count.textContent=cart.reduce((s,x)=>s+x.qty,0);
  document.getElementById("cartItems").innerHTML=cart.length
    ? cart.map(x=>`
        <div class="cart-line">
          <div>
            <b>${x.name}</b><br>
            <small style="color:var(--muted)">${x.variation||''}</small><br>
            ${money(x.price)} × <input type="number" min="1" value="${x.qty}" data-qty="${cartKey(x)}" class="qty-input">
          </div>
          <div>
            <b>${money(x.price*x.qty)}</b><br>
            <button data-remove="${cartKey(x)}">حذف</button>
          </div>
        </div>
      `).join("")
    : '<p class="empty">السلة لسه فاضية. اختار منتجات تعجبك.</p>';
  document.getElementById("cartTotal").textContent=money(cart.reduce((s,x)=>s+x.price*x.qty,0));
}

function updateQuantity(key, newQty) {
  const item = cart.find(x => cartKey(x) === key);
  const qty = parseInt(newQty, 10);
  if (!item || isNaN(qty)) return;
  if (qty <= 0) {
    cart = cart.filter(x => cartKey(x) !== key);
  } else {
    item.qty = qty;
  }
  save();
  toast('تم تحديث الكمية');
}

function openCart(){drawer.classList.add("open");overlay.classList.add("show");}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show");}
function toast(t){const el=document.getElementById("toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1900);}

function toggleWishlist(productId) {
  const product = products.find(p => p.id === productId);
  const index = wishlist.findIndex(item => item.id === productId);
  if (index === -1) {
    wishlist.push(product);
    toast('تمت إضافة المنتج إلى المفضلة');
  } else {
    wishlist.splice(index, 1);
    toast('تمت إزالة المنتج من المفضلة');
  }
  localStorage.setItem('lavora_wishlist', JSON.stringify(wishlist));
  updateWishlistCount();
}

function updateWishlistCount() {
  const count = wishlist.length;
  if (wishlistButton) {
    wishlistButton.innerHTML = count > 0 ? `♡ <span>${count}</span>` : '♡';
  }
}

function displayRelatedProducts(currentProduct) {
  const existing = quickViewModal.querySelector('.related-products');
  if (existing) existing.remove();

  const related = products.filter(p => p.id !== currentProduct.id && p.category === currentProduct.category);
  if (!related.length) return;

  const relatedSection = document.createElement('div');
  relatedSection.className = 'related-products';
  relatedSection.innerHTML = `
    <h4>منتجات مشابهة</h4>
    <div class="related-grid">
      ${related.slice(0, 4).map(p => `
        <article class="related-card" data-related="${p.id}">
          <img src="${p.img}" alt="${p.name}" loading="lazy">
          <span>${p.name}</span>
          <b>${money(p.price)}</b>
        </article>
      `).join('')}
    </div>
  `;
  quickViewModal.appendChild(relatedSection);

  relatedSection.querySelectorAll('[data-related]').forEach(card => {
    card.onclick = () => {
      const p = products.find(x => x.id === +card.dataset.related);
      if (p) openQuickView(p);
    };
  });
}

function addToCart(productId, variation) {
  const p = products.find(x => x.id === productId);
  if (!p) return;
  const v = variation || p.variations[0];
  const item = cart.find(x => x.id === p.id && x.variation === v);
  item ? item.qty++ : cart.push({...p, variation: v, qty: 1});
  save();
  toast("اتضاف المنتج للسلة");
}

grid.addEventListener("click", function(e) {
  const wishBtn = e.target.closest("[data-wishlist]");
  if (wishBtn) {
    toggleWishlist(+wishBtn.dataset.wishlist);
    renderProducts();
    return;
  }

  const addBtn = e.target.closest("[data-add]");
  if (addBtn) {
    addToCart(+addBtn.dataset.add);
    return;
  }

  const card = e.target.closest(".product-card");
  if (card) {
    const p = products.find(x => x.id === +card.querySelector("[data-add]").dataset.add);
    if (p) openQuickView(p);
  }
});

document.getElementById("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(b){cart=cart.filter(x=>cartKey(x)!==b.dataset.remove);save();}});
document.getElementById("cartItems").addEventListener("change",e=>{const i=e.target.closest("[data-qty]");if(i){updateQuantity(i.dataset.qty, i.value);}});

document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;active=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts();});

document.querySelectorAll(".category-card").forEach(b=>b.addEventListener("click",()=>{active=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter===active));document.getElementById("products").scrollIntoView();renderProducts();}));

document.getElementById("searchInput").addEventListener("input",renderProducts);

document.getElementById("cartToggle").onclick=openCart;document.getElementById("closeCart").onclick=closeCart;overlay.onclick=closeCart;

document.getElementById("menuToggle").onclick=()=>document.getElementById("nav").classList.toggle("open");

document.getElementById("searchToggle").onclick=()=>{document.getElementById("products").scrollIntoView();document.getElementById("searchInput").focus();};

document.getElementById("checkoutBtn").onclick=openCheckout;

document.getElementById("themeToggle").onclick = () => {
  body.classList.toggle('dark-mode');
  const icon = document.getElementById('themeToggle');
  icon.textContent = body.classList.contains('dark-mode') ? '☾' : '☀️';
  localStorage.setItem('lavora_theme', body.classList.contains('dark-mode') ? 'dark' : 'light');
};

const savedTheme = localStorage.getItem('lavora_theme');
if (savedTheme === 'dark') {
  body.classList.add('dark-mode');
  document.getElementById('themeToggle').textContent = '☾';
}

document.getElementById("year").textContent=new Date().getFullYear();

// Initialize wishlist count on load
document.addEventListener('DOMContentLoaded', () => {
  updateWishlistCount();
});

renderProducts();
renderCart();