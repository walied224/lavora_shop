const products=[
{id:1,name:"سماعة لاسلكية",category:"إلكترونيات",price:650,img:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=85"},
{id:2,name:"ساعة يد أنيقة",category:"موضة وإكسسوارات",price:890,img:"https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=700&q=85"},
{id:3,name:"مصباح ديكور",category:"منزل ومطبخ",price:420,img:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=85"},
{id:4,name:"حقيبة يومية",category:"موضة وإكسسوارات",price:720,img:"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=85"},
{id:5,name:"كوب حراري",category:"منزل ومطبخ",price:280,img:"https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=700&q=85"},
{id:6,name:"نظارة شمسية",category:"موضة وإكسسوارات",price:540,img:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=85"},
{id:7,name:"عطر يومي",category:"عناية وجمال",price:780,img:"https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=700&q=85"},
{id:8,name:"سماعة رأس",category:"إلكترونيات",price:1150,img:"https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=85"}
];
// عدّل رقم واتساب هنا بصيغة دولية بدون + أو مسافات، مثال مصر: 2010XXXXXXXX
const WHATSAPP_NUMBER="201206732030";
let cart=JSON.parse(localStorage.getItem("hatlaqi_cart")||"[]"),active="الكل";
const grid=document.getElementById("productGrid"),count=document.getElementById("cartCount"),drawer=document.getElementById("cartDrawer"),overlay=document.getElementById("overlay");
const money=n=>new Intl.NumberFormat("ar-EG").format(n)+" ج.م";
function renderProducts(){const q=document.getElementById("searchInput").value.trim().toLowerCase();const shown=products.filter(p=>(active==="الكل"||p.category===active)&&(p.name.toLowerCase().includes(q)||p.category.toLowerCase().includes(q)));grid.innerHTML=shown.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.style.display='none';this.parentElement.innerHTML='<span>هتلاقي SHOP</span>'"></div><div class="product-category">${p.category}</div><h3>${p.name}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-btn" data-add="${p.id}" aria-label="أضف ${p.name} للسلة">+</button></div></article>`).join("")||"<p>مفيش منتجات مطابقة لبحثك حاليًا.</p>";}
function save(){localStorage.setItem("hatlaqi_cart",JSON.stringify(cart));renderCart();}
function renderCart(){count.textContent=cart.reduce((s,x)=>s+x.qty,0);document.getElementById("cartItems").innerHTML=cart.length?cart.map(x=>`<div class="cart-line"><div><b>${x.name}</b><br>${money(x.price)} × ${x.qty}</div><div><b>${money(x.price*x.qty)}</b><br><button data-remove="${x.id}">حذف</button></div></div>`).join(""):'<p class="empty">السلة لسه فاضية. اختار منتجات تعجبك.</p>';document.getElementById("cartTotal").textContent=money(cart.reduce((s,x)=>s+x.price*x.qty,0));}
function openCart(){drawer.classList.add("open");overlay.classList.add("show");}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show");}
function toast(t){const el=document.getElementById("toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),1900);}
grid.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const p=products.find(x=>x.id===+b.dataset.add),item=cart.find(x=>x.id===p.id);item?item.qty++:cart.push({...p,qty:1});save();toast("اتضاف المنتج للسلة");});
document.getElementById("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(b){cart=cart.filter(x=>x.id!==+b.dataset.remove);save();}});
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;active=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts();});
document.querySelectorAll(".category-card").forEach(b=>b.addEventListener("click",()=>{active=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x.dataset.filter===active));document.getElementById("products").scrollIntoView();renderProducts();}));
document.getElementById("searchInput").addEventListener("input",renderProducts);
document.getElementById("cartToggle").onclick=openCart;document.getElementById("closeCart").onclick=closeCart;overlay.onclick=closeCart;
document.getElementById("menuToggle").onclick=()=>document.getElementById("nav").classList.toggle("open");
document.getElementById("searchToggle").onclick=()=>{document.getElementById("products").scrollIntoView();document.getElementById("searchInput").focus();};
document.getElementById("checkoutBtn").onclick=()=>{if(!cart.length){toast("السلة فاضية");return;}if(WHATSAPP_NUMBER==="201000000000"){toast("أضف رقم واتساب المتجر داخل script.js أولًا");return;}const lines=cart.map(x=>`- ${x.name} × ${x.qty} = ${x.price*x.qty} ج.م`).join("%0A");const total=cart.reduce((s,x)=>s+x.price*x.qty,0);const msg=`مرحبًا، أريد تأكيد الطلب من هتلاقي Shop:%0A${lines}%0Aالإجمالي التقريبي: ${total} ج.م`;window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`,"_blank");};
document.getElementById("year").textContent=new Date().getFullYear();renderProducts();renderCart();
