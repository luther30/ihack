
// EMBER SALE schedule: Lagos/WAT (UTC+01:00). End is exclusive so all of Jan 5 is included.
const EMBER_START = Date.parse('2026-12-01T00:00:00+01:00');
const EMBER_END = Date.parse('2027-01-06T00:00:00+01:00');
const EMBER_RATE = 0.75;
const EMBER_MULTIPLIER = 1 - EMBER_RATE;
const money=n=>'$'+Number(n).toFixed(2);
function emberSaleActive(now=Date.now()){const timestamp=now instanceof Date?now.getTime():Number(now);return timestamp>=EMBER_START && timestamp<EMBER_END;}
function emberPrice(basePrice,now=Date.now()){const amount=Number(basePrice)||0;return Number((amount*(emberSaleActive(now)?EMBER_MULTIPLIER:1)).toFixed(2));}
function priceInfo(product){
  const price=Number(product.price)||0, other=Number(product.old)||0;
  // In the supplied catalogue, a higher `old` value is a compare-at price;
  // a lower `old` value represents a variable-price range, not a price hike.
  if(other>price && price>0) return {low:price,high:price,regular:price,compare:other,variable:false};
  if(other>0 && other<price) return {low:other,high:price,regular:other,compare:null,variable:true};
  return {low:price,high:price,regular:price,compare:null,variable:false};
}
function currentPrice(product){const r=priceInfo(product);return emberPrice(r.low);}
function displayRange(product,discounted=false){const r=priceInfo(product),factor=discounted&&emberSaleActive()?EMBER_MULTIPLIER:1;const a=money(r.low*factor),b=money(r.high*factor);return r.low===r.high?a:`From ${a} – ${b}`;}
function isScoopProduct(product){return Array.isArray(product.scoopOptions)&&product.scoopOptions.length>0;}
function scoopCount(options={}){const match=String(options['Scoop Amount']||'5 scoops').match(/^(\d+)\s+scoops?$/i);return match?Number(match[1]):5;}
function productUnitPrice(product,options={}){const unitCents=Math.round(currentPrice(product)*100);return (unitCents*(isScoopProduct(product)?scoopCount(options):1))/100;}
function priceMarkup(product){const r=priceInfo(product);if(isScoopProduct(product)){const base=currentPrice(product);const max=Math.max(1,...(product.scoopOptions||[]).map(option=>scoopCount({'Scoop Amount':option})));return `From ${money(base)} · up to ${money(base*max)}`;}if(emberSaleActive())return `<span class="ember-price">${displayRange(product,true)}</span>`;if(r.compare)return `<span class="old">${money(r.compare)}</span><span>${money(r.regular)}</span>`;return displayRange(product,false);}
let PRODUCTS=[];
fetch('/assets/products.json').then(r=>r.json()).then(data=>{PRODUCTS=data;renderProducts();renderProductDetail();renderCart();renderWishlist();initEmberPopup();});
let cart=JSON.parse(localStorage.getItem('lgsd_cart')||'[]'), wishlist=JSON.parse(localStorage.getItem('lgsd_wishlist')||'[]'), currentPayment='';
const categoryNames={'mystery-scoop':'Mystery Scoop','safety-keychain-set':'Safety Keychain Set','single-safety-items':'Single Safety Items','fashion-bag':'Fashion Bags','false-nails':'False Nails'};
function productCard(p){const sale=priceInfo(p);const pct=sale.compare?Math.round((1-sale.low/sale.compare)*100):0;const customerReviews=p.importedReviews?.reviews||[];const average=customerReviews.length?Math.round(customerReviews.reduce((sum,review)=>sum+(Number(review.rating)||0),0)/customerReviews.length):0;const ratingMarkup=customerReviews.length?`<span>${'?'.repeat(average)}</span> <span>(${customerReviews.length})</span>`:'<span>(0)</span>';return `<article class="product ex-product"><div class="ex-product-media"><a class="product-image product-image-link" href="product.html?id=${p.id}"><img src="${p.image}" alt="${escapeHTML(p.name)}" loading="lazy"></a>${pct>0?`<span class="ex-sale-badge">-${pct}%</span>`:''}<div class="ex-card-actions"><a href="product.html?id=${p.id}" class="ex-quick">Quick view</a><button type="button" data-card-wish="${p.id}" aria-label="Add ${escapeHTML(p.name)} to wishlist">?</button><button type="button" data-card-compare="${p.id}" aria-label="Compare ${escapeHTML(p.name)}">?</button></div></div><div class="rating">${ratingMarkup}</div><h3><a class="product-title-link" href="product.html?id=${p.id}">${escapeHTML(p.name)}</a></h3><div class="price">${priceMarkup(p)}</div><a class="ex-card-cart" href="product.html?id=${p.id}">Choose options</a></article>`}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function mysteryScoopDescription(product){
 const productDescription=/press[\s-]*on nails/i.test(product.name)
  ? `<h2>As seen on TikTok video</h2>
 <p>Inside the box are assorted styles of handmade press-on nails, ready to ship. Each lucky nails ball contains one pair of 100% handmade nails.</p>
 <h3>Nail package includes</h3><ul><li>24 sticky pads</li><li>1 nail file</li><li>1 cuticle pusher</li></ul>
 <p>Our nail artists make every set by hand. We take pride in the quality and handmade care in every box. Welcome to your lucky nails ball!</p>`
  : `<h2>About your mystery scoop</h2><p>Your scoop is a surprise selection of products from our store. Choose your scoop amount, and we will pack the items selected for your order.</p>`;
 return `${productDescription}
 <p>Due to the high volume of orders, we can no longer film every order. You can choose the video add-on to see what you received early. If you order a video, please write your TikTok account name in the Order notes. When we post your video, we will tag your account.</p>
 <h2>How it works</h2>
 <p>We have a bin of small capsules, each labeled with a product from our store. We scoop the number of capsules you selected to determine which products go into your package. We may include extra products when the items selected are smaller. The plastic capsules are not included in your order.</p>
 <h2>Regions we ship to</h2>
 <p>We have recently added more destinations to our shipping list. We work with reliable carriers to help packages arrive safely. Please read the destination-specific notes below. If your country can receive international parcels but is not listed, please contact us.</p>
 <h3>North America</h3><ul>
 <li>United States</li>
 <li>Canada: No bulk orders. Each order may include up to 2 Lucky Spoons. The recipient's full name is required; abbreviations or only a first or last name are not accepted. Only one order per recipient per week is allowed. Do not use a company, warehouse, hotel, restaurant, or other commercial institution as the recipient. Names containing terms such as “Inc,” “TD,” or “Corporation” are not accepted.</li>
 <li>Mexico</li></ul>
 <h3>Europe</h3><ul>
 <li>France, United Kingdom, Germany, Italy, Spain, Netherlands, Belgium, Austria, Czech Republic, Romania, Slovakia, Hungary, Norway, Luxembourg, Cyprus, Bulgaria, Croatia, Sweden, Denmark, Finland, Estonia, Latvia, and Lithuania. Some carriers deliver only to pickup points or lockers. Provide accurate, complete contact information to avoid delivery problems.</li>
 <li>Poland: Packstation addresses are supported only in Warsaw, Wroclaw, Poznan, and Krakow.</li>
 <li>Portugal and Greece: PO Box addresses are not accepted.</li>
 <li>Switzerland: If parcels received by one recipient in a day exceed CHF 62 in total, customs may charge additional VAT and duties.</li>
 <li>Ireland: No large orders. Each package may include up to 2 Lucky Spoons or 2 Lucky Drawers.</li></ul>
 <h3>Asia</h3><ul>
 <li>Singapore, Malaysia, the Philippines, Thailand, and Vietnam.</li>
 <li>South Korea: No bulk orders. Each order may include up to 1 Lucky Spoon or 1 Lucky Drawer. Write the recipient's name, address, and other shipping details in Korean. Korean customs requires the recipient's personal customs clearance code, which must match the recipient's name and phone number. The code format is P followed by 12 digits (for example, P123456789012). Include this code in the Order notes.</li>
 <li>Japan: Personal-use parcels only. Do not use a commercial address, such as a company, warehouse, restaurant, or hotel. The recipient is responsible for losses caused by customs treating an address as commercial. Provide the recipient's full name; abbreviations or only a first or last name may delay customs clearance.</li>
 <li>Israel: The Gaza Strip is not reachable. Delivery is usually made to your door. Provide a precise address and accurate phone number. Contact us if you prefer pickup-point delivery.</li>
 <li>United Arab Emirates: PO Box addresses are not accepted. Provide a precise address and accurate phone number. No bulk orders; each order may include up to 2 Lucky Spoons or 2 Lucky Drawers.</li>
 <li>Saudi Arabia: PO Box addresses are not accepted.</li>
 <li>Kuwait and Qatar: PO Box addresses are not accepted. Provide a precise address and accurate phone number.</li></ul>
 <h3>Australia and New Zealand</h3><ul><li>Australia</li><li>New Zealand</li></ul>`;
}
function renderProducts(){const grid=document.getElementById('productGrid');if(!grid)return;const pageCat=document.body.dataset.category||'all';let list=PRODUCTS.filter(p=>pageCat==='all'||p.category===pageCat);const filter=document.querySelector('.filter.active');if(filter&&filter.dataset.filter!=='all')list=list.filter(p=>p.category===filter.dataset.filter);grid.innerHTML=list.map(productCard).join('')||'<p>No products in this collection yet.</p>';const count=document.getElementById('productCount');if(count)count.textContent=list.length+' products'}
function renderProductDetail(){
 const root=document.getElementById('productDetail');if(!root)return;
 const id=Number(new URLSearchParams(location.search).get('id'));const p=PRODUCTS.find(x=>x.id===id);
 if(!p){root.innerHTML='<p>Product not found. <a href="products.html">Return to shop</a>.</p>';return;}
 const related=PRODUCTS.filter(x=>x.category===p.category&&x.id!==p.id).slice(0,8);
 const category=categoryNames[p.category]||'Collection';
 const sizes=(p.sizes||[]).filter(Boolean),colors=(p.colors||[]).filter(Boolean);
 const variants=(p.variants||[]).filter(v=>v&&v.name&&Array.isArray(v.options));
 const scoopAmounts=(p.scoopOptions||[]).filter(Boolean);
 const brandOptions=(p.brandOptions||[]).filter(Boolean);
 const videoOptions=(p.videoOptions||[]).filter(Boolean);
 const colorHex={'Red':'#e53935','Silver':'#c0c0c0','Light Blue':'#8ecae6','Light Purple':'#c9a3e8','Black':'#171717','White':'#ffffff','Green':'#278447','Pink':'#f4a7c5','Blue':'#2878c7','Orange':'#f28c28','Yellow':'#f5d547','Teal':'#168f8b','Purple':'#8a4dbf','Hot Pink':'#ff1493','Candy Pink':'#ff9fc8','Navy':'#14264d','Baby Blue':'#b8e2f2','Baby Pink':'#f8c8dc','Mint':'#a8e6cf','Sage Green':'#9caf88','Olive Green':'#708238','Emerald':'#087f5b','Burgundy':'#800020','Wine Red':'#722f37','Maroon':'#800000','Brown':'#8b5a2b','Chocolate':'#5b3524','Beige':'#d8c3a5','Tan':'#c19a6b','Cream':'#fffdd0','Ivory':'#fffff0','Grey':'#808080','Charcoal':'#36454f','Gold':'#d4af37','Rose Gold':'#b76e79','Copper':'#b87333','Lilac':'#c8a2c8','Lavender':'#e6e6fa','Pastel':'#e8cfe8','Neon Pink':'#ff10f0','Neon Green':'#39ff14','Neon Orange':'#ff5f1f','Turquoise':'#40e0d0','Aqua':'#00ffff','Royal Blue':'#4169e1','Sky Blue':'#87ceeb','Peach':'#ffcba4','Coral':'#ff7f50','Fuchsia':'#ff00ff','Clear':'#f7f7f7'};
 const optionGroup=(name,values)=>values.length?`<div class="woo-option" data-option-group data-option-name="${escapeHTML(name)}"><span>${escapeHTML(name)}</span><div class="woo-option-chips ${(name==='Color'||name==='Color / Design')?'color-option-chips':''}">${values.map(v=>`<button type="button" class="woo-choice ${(name==='Color'||name==='Color / Design')?'woo-color-choice':''}" data-value="${escapeHTML(v)}">${(name==='Color'||name==='Color / Design')&&colorHex[v]?`<i class="color-swatch" style="--swatch:${colorHex[v]}"></i>`:''}<span>${escapeHTML(v)}</span></button>`).join('')}</div></div>`:'';
 const availableColors=colors;
 let optionMarkup='';
 if(p.category==='fashion-bag'){
   optionMarkup=optionGroup('Color',availableColors)+optionGroup('Size',sizes)+variants.map(v=>optionGroup(v.name,v.options)).join('');
 } else if(isScoopProduct(p)){
   optionMarkup=optionGroup('Scoop Amount',scoopAmounts)+optionGroup('Color / Design',availableColors)+optionGroup('Size',sizes)+optionGroup('Brand',brandOptions)+optionGroup('Would you like a video?',videoOptions);
 } else {
   optionMarkup=optionGroup('Color / Design',availableColors)+optionGroup('Size',sizes)+variants.map(v=>optionGroup(v.name,v.options)).join('');
 }
 const availability=p.availability||'Availability to be confirmed';
 const active=emberSaleActive();
 const galleryImages=[...new Set([p.image,...(Array.isArray(p.galleryImages)?p.galleryImages:[]),...(Array.isArray(p.images)?p.images:[])].filter(Boolean))].slice(0,7);
 const image=escapeHTML(galleryImages[0]||'assets/images/hero-personal-safety-tools.jfif');
 const price=priceInfo(p);
 const shownPrice=isScoopProduct(p)?money(currentPrice(p)):active?`<ins>${money(currentPrice(p))}</ins>`:priceMarkup(p);
 const importedReviews=(p.importedReviews?.reviews||[]).slice(0,6);
 const reviewMarkup=importedReviews.length
  ? `<div class="woo-imported-reviews">${importedReviews.map(review=>{const avatar=review.avatarUrl?`<img class="live-review-photo" src="${escapeHTML(review.avatarUrl)}" alt="${escapeHTML(review.name||'Customer')}" loading="lazy">`:'<div class="review-photo-placeholder">Customer photo</div>';return `<article class="woo-imported-review"><div>${avatar}</div><div><h3>${escapeHTML(review.name||'Customer')} <time>${escapeHTML(review.date||'Recent purchase')}</time></h3><p class="woo-review-rating" aria-label="${Number(review.rating)||0} out of 5 stars">${'?'.repeat(Math.max(0,Math.min(5,Number(review.rating)||0)))}</p><p>${escapeHTML(review.text||review.excerpt||'')}</p></div></article>`}).join('')}</div>`
  : '<p id="noProductReviews">There are no published reviews yet.</p>';
 const optionRows=[['Availability',availability],['Category',category],['SKU',`LGSD-${String(p.id).padStart(4,'0')}`],['Size',sizes.join(', ')||'Not specified'],['Color',availableColors.join(', ')]];
 root.innerHTML=`
 <div class="woo-breadcrumb"><a href="index.html">Home</a><span>/</span><a href="products.html">Products</a><span>/</span><a href="${p.category}.html">${escapeHTML(category)}</a><span>/</span><strong>${escapeHTML(p.name)}</strong></div>
 <section class="woo-single-product">
  <div class="woo-gallery"><div class="woo-main-photo" id="productSwipeGallery" aria-label="Swipe left or right to view and select product styles"><button class="gallery-arrow gallery-prev" type="button" aria-label="Previous image">‹</button><img id="detailMainImage" src="${image}" alt="${escapeHTML(p.name)}" title="Swipe or use arrows to view styles"><button class="gallery-arrow gallery-next" type="button" aria-label="Next image">›</button><span class="zoom-hint">Swipe to explore · tap image to zoom</span><span class="gallery-counter" id="galleryCounter">1 / ${galleryImages.length}</span></div><div class="gallery-selection-label" id="gallerySelectionLabel">Selected look: Main product image</div><div class="woo-gallery-thumbs">${galleryImages.map((src,i)=>`<button class="woo-thumb ${i===0?'active':''}" type="button" data-gallery-index="${i}"><img src="${escapeHTML(src)}" alt="${escapeHTML(p.name)} image ${i+1}"></button>`).join('')}</div></div>
  <div class="woo-summary"><p class="woo-category">Category: <a href="${p.category}.html">${escapeHTML(category)}</a></p>
   <h1>${escapeHTML(p.name)}</h1><p class="woo-reviews"><span>${importedReviews.length?'★★★★★':'No rating'}</span> <a href="#reviews">${importedReviews.length?`(${importedReviews.length} reviews)`:'(No reviews yet)'}</a></p>
   <p class="woo-stock"><i></i>${escapeHTML(availability)}</p>
   <div class="woo-price" id="wooDetailPrice">${shownPrice}</div>
   ${p.description?`<p class="woo-short-description">${escapeHTML(p.description)}</p>`:''}
   <div class="woo-variation-form">${optionMarkup}</div>
   <div class="woo-quantity-add"><label>Quantity<input id="detailQty" type="number" min="1" max="99" value="1"></label><button class="btn" id="detailAdd" type="button">ADD TO CART · ${money(currentPrice(p))}</button></div>
   <button class="woo-clear" id="clearOptions" type="button">Clear</button>
   <div class="woo-wishlist-compare"><button type="button" id="detailWishlist" aria-label="Add to wishlist">♡ Add to wishlist</button><button type="button" aria-label="Compare">⇄ Compare</button></div>
   <div class="woo-meta"><p><b>SKU:</b> LGSD-${String(p.id).padStart(4,'0')}</p><p><b>Category:</b> <a href="${p.category}.html">${escapeHTML(category)}</a></p><p><b>Delivery times:</b> 5–14 working days (estimate; confirm destination at checkout).</p></div>
   <div class="woo-safe-checkout"><span>✓</span><div><b>Guarantee Safe Checkout</b><small>Secure payment options will appear when payment processing is activated.</small></div></div>
  </div>
 </section>
 <section class="woo-product-tabs" id="reviews"><div class="woo-tab-buttons"><button class="woo-tab active" data-tab="description">Description</button><button class="woo-tab" data-tab="additional">Additional information</button><button class="woo-tab" data-tab="reviews">Reviews (${p.importedReviews&&p.importedReviews.reviews.length?p.importedReviews.reviews.length:0})</button></div>
  <div class="woo-tab-content active" id="woo-tab-description"><h2>Description</h2>${isScoopProduct(p)?mysteryScoopDescription(p):`<p>${escapeHTML(p.description||'Product description has not yet been supplied.')}</p>`}</div>
  <div class="woo-tab-content" id="woo-tab-additional"><h2>Additional information</h2><table>${optionRows.map(r=>`<tr><th>${escapeHTML(r[0])}</th><td>${escapeHTML(r[1])}</td></tr>`).join('')}</table></div>
  <div class="woo-tab-content" id="woo-tab-reviews"><h2>Reviews</h2><div id="liveReviewList"></div>${reviewMarkup}<h3>${importedReviews.length?'Share your review':'Be the first to review'} “${escapeHTML(p.name)}”</h3><p>Reviews are published after a quick authenticity check. Add a photo URL if you would like to include an image.</p><form class="woo-review-form" id="productReviewForm"><label>Your rating<select name="rating" required><option value="">Select</option><option value="5">★★★★★</option><option value="4">★★★★</option><option value="3">★★★</option><option value="2">★★</option><option value="1">★</option></select></label><label>Your review *<textarea name="comment" minlength="10" maxlength="2000" required></textarea></label><div class="woo-review-grid"><label>Name *<input name="reviewerName" maxlength="80" required></label><label>Photo URL (optional)<input name="imageUrl" type="url" placeholder="https://..."></label></div><label class="review-honeypot" aria-hidden="true">Leave this field empty<input name="website" tabindex="-1" autocomplete="off"></label><p class="review-submit-status" id="reviewSubmitStatus" role="status" aria-live="polite"></p><button class="btn" type="submit">SUBMIT REVIEW</button></form></div>
 </section>
 ${related.length?`<section class="related-products woo-related"><h2>Related products</h2><div class="product-grid">${related.map(productCard).join('')}</div></section>`:''}
 <section class="woo-recently-viewed"><h2>Recently viewed</h2><div class="product-grid">${PRODUCTS.filter(x=>x.id!==p.id).slice(0,4).map(productCard).join('')}</div></section>`;
 const mainPhoto=document.getElementById('detailMainImage');let galleryIndex=0;const galleryNames=galleryImages.map((src,i)=>{const file=src.split('/').pop().replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ');return i===0?'Main product image':file;});const setGalleryImage=(i)=>{galleryIndex=(i+galleryImages.length)%galleryImages.length;mainPhoto.src=galleryImages[galleryIndex];root.querySelectorAll('.woo-thumb').forEach((b,j)=>b.classList.toggle('active',j===galleryIndex));const counter=document.getElementById('galleryCounter');if(counter)counter.textContent=`${galleryIndex+1} / ${galleryImages.length}`;const label=document.getElementById('gallerySelectionLabel');if(label)label.textContent=`Selected look: ${galleryNames[galleryIndex]}`;};const swipeArea=document.getElementById('productSwipeGallery');let swipeStartX=0,swipeStartY=0;swipeArea?.addEventListener('touchstart',e=>{const t=e.changedTouches[0];swipeStartX=t.clientX;swipeStartY=t.clientY;},{passive:true});swipeArea?.addEventListener('touchend',e=>{const t=e.changedTouches[0],dx=t.clientX-swipeStartX,dy=t.clientY-swipeStartY;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.15)setGalleryImage(galleryIndex+(dx<0?1:-1));},{passive:true});root.querySelectorAll('.woo-thumb').forEach(b=>b.addEventListener('click',()=>setGalleryImage(Number(b.dataset.galleryIndex))));root.querySelector('.gallery-prev')?.addEventListener('click',()=>setGalleryImage(galleryIndex-1));root.querySelector('.gallery-next')?.addEventListener('click',()=>setGalleryImage(galleryIndex+1));mainPhoto?.addEventListener('click',()=>{const zoom=document.createElement('div');zoom.className='ex-image-lightbox';zoom.innerHTML=`<button type="button" aria-label="Close image">×</button><img src="${mainPhoto.src}" alt="${escapeHTML(p.name)}">`;zoom.addEventListener('click',()=>zoom.remove());document.body.appendChild(zoom);});
 const add=document.getElementById('detailAdd');
 const selectedProductOptions=()=>{const o={};root.querySelectorAll('[data-option-group]').forEach(g=>{const b=g.querySelector('.woo-choice.selected');if(b)o[g.dataset.optionName]=b.dataset.value;});return o;};
 const updateAddButton=()=>{const q=Math.min(99,Math.max(1,Number(document.getElementById('detailQty').value)||1));const o=selectedProductOptions();const itemPrice=productUnitPrice(p,o);const unit=itemPrice+(o['Would you like a video?']==='Yes'?10:0);const detailPrice=document.getElementById('wooDetailPrice');if(detailPrice)detailPrice.textContent=money(itemPrice);add.textContent=`ADD TO CART · ${money(unit*q)}`;};
 root.querySelectorAll('.woo-option-chips').forEach(group=>group.addEventListener('click',e=>{const btn=e.target.closest('.woo-choice');if(!btn)return;group.querySelectorAll('.woo-choice').forEach(x=>x.classList.toggle('selected',x===btn));updateAddButton();}));
 document.getElementById('detailQty').addEventListener('input',updateAddButton);
 updateAddButton();
 add.addEventListener('click',()=>{const qty=Math.min(99,Math.max(1,Number(document.getElementById('detailQty').value)||1));const options=selectedProductOptions();let missing='';root.querySelectorAll('[data-option-group]').forEach(group=>{if(!group.querySelector('.woo-choice.selected')&&!missing)missing=group.dataset.optionName;});if(missing){showToast('Please choose '+missing);return;}if(galleryImages.length>1)options['Selected photo / style']=galleryNames[galleryIndex];for(let i=0;i<qty;i++)addToCart(p.id,options);});
 document.getElementById('clearOptions').addEventListener('click',()=>{root.querySelectorAll('.woo-choice').forEach(x=>x.classList.remove('selected'));document.getElementById('detailQty').value=1;});
 root.querySelectorAll('.woo-tab').forEach(tab=>tab.addEventListener('click',()=>{root.querySelectorAll('.woo-tab').forEach(x=>x.classList.toggle('active',x===tab));root.querySelectorAll('.woo-tab-content').forEach(x=>x.classList.toggle('active',x.id==='woo-tab-'+tab.dataset.tab));}));
 const wishBtn=document.getElementById('detailWishlist');
 if(wishBtn)wishBtn.addEventListener('click',()=>{addToWishlist(p.id);showToast('Saved to your wishlist');});
 document.title=p.name+' | Lovely Girl Self Defense';
 loadProductReviews(p.id,importedReviews.length);
 const reviewForm=document.getElementById('productReviewForm');
 reviewForm?.addEventListener('submit',async event=>{
  event.preventDefault();
  const form=event.currentTarget;
  const status=document.getElementById('reviewSubmitStatus');
  const submit=form.querySelector('button[type="submit"]');
  if(!(form instanceof HTMLFormElement)||!(submit instanceof HTMLButtonElement))return;
  submit.disabled=true;
  if(status)status.textContent='Submitting your review…';
  try{
   const formData=new FormData(form);
   const response=await fetch(`/api/products/${p.id}/reviews`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(formData.entries()))});
   const result=await response.json();
   if(!response.ok)throw Error(result.error||'Your review could not be submitted.');
   form.reset();
   if(status)status.textContent='Thank you. Your review is awaiting approval before it appears publicly.';
  }catch(error){
   if(status)status.textContent=error.message||'Your review could not be submitted.';
  }finally{submit.disabled=false;}
 });
}
async function loadProductReviews(productId,importedCount){
 const list=document.getElementById('liveReviewList');
 if(!list)return;
 try{
  const response=await fetch(`/api/products/${productId}/reviews`,{cache:'no-store'});
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Live reviews could not be loaded.');
  const reviews=(result.reviews||[]).slice(0,Math.max(0,6-importedCount));
  list.innerHTML=reviews.map(review=>{
   const image=review.image_url?`<img class="live-review-photo" src="${escapeHTML(review.image_url)}" alt="Photo from ${escapeHTML(review.reviewer_name)}" loading="lazy">`:'<div class="review-photo-placeholder" aria-label="No customer photo supplied">Customer photo not supplied</div>';
   const stars='★'.repeat(Math.max(0,Math.min(5,Number(review.rating)||0)));
   const date=new Date(review.created_at).toLocaleDateString();
   return `<article class="woo-imported-review"><div>${image}</div><div><h3>${escapeHTML(review.reviewer_name)} <time>${escapeHTML(date)}</time></h3><p class="woo-review-rating" aria-label="${Number(review.rating)||0} out of 5 stars">${stars}</p><p>${escapeHTML(review.comment)}</p></div></article>`;
  }).join('');
  list.querySelectorAll('.live-review-photo').forEach(image=>image.addEventListener('error',()=>{const placeholder=document.createElement('div');placeholder.className='review-photo-placeholder';placeholder.textContent='Customer photo not available';image.replaceWith(placeholder);},{once:true}));
  document.getElementById('noProductReviews')?.remove();
  const count=importedCount+reviews.length;
  const tab=document.querySelector('.woo-tab[data-tab="reviews"]');
  if(tab)tab.textContent=`Reviews (${count})`;
  const summary=document.querySelector('.woo-reviews a');
  if(summary)summary.textContent=count?`(${count} reviews)`:'(No reviews yet)';
  if(!count&&!document.getElementById('noProductReviews'))list.innerHTML='<p id="noProductReviews">There are no published reviews yet.</p>';
 }catch(error){
  console.error('Unable to load product reviews',error);
 }
}
function lineUnitPrice(p,item){return productUnitPrice(p,item.options||{})+((item.options||{})['Would you like a video?']==='Yes'?10:0)}
function merchandiseSubtotal(){return cart.reduce((s,x)=>{const p=PRODUCTS.find(a=>a.id===x.id);return s+(p?productUnitPrice(p,x.options||{})*x.qty:0)},0)}
function videoAddonSubtotal(){return cart.reduce((s,x)=>s+((x.options||{})['Would you like a video?']==='Yes'?10*x.qty:0),0)}
function cartSubtotal(){return merchandiseSubtotal()+videoAddonSubtotal()}
function saveCart(){localStorage.setItem('lgsd_cart',JSON.stringify(cart));renderCart();updateCheckoutTotals()}
function addToCart(id,options={}){const p=PRODUCTS.find(x=>x.id===id);if(!p)return;const key=JSON.stringify(options);const item=cart.find(x=>x.id===id&&JSON.stringify(x.options||{})===key);if(item)item.qty++;else cart.push({id,qty:1,options});saveCart();showToast('Added to your bag')}
function changeQty(id,d,optionsKey='{}'){const x=cart.find(a=>a.id===id&&JSON.stringify(a.options||{})===optionsKey);if(!x)return;x.qty+=d;if(x.qty<1)cart=cart.filter(a=>a!==x);saveCart()}
function removeItem(id,optionsKey='{}'){cart=cart.filter(x=>!(x.id===id&&JSON.stringify(x.options||{})===optionsKey));saveCart()}
function renderCart(){const count=cart.reduce((s,x)=>s+x.qty,0),total=cartSubtotal();const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};set('cartCount',count);set('drawerCount','('+count+')');set('subtotal',money(total));const box=document.getElementById('cartItems');if(box)box.innerHTML=cart.length?cart.map(x=>{const p=PRODUCTS.find(a=>a.id===x.id);if(!p)return '';const key=JSON.stringify(x.options||{}).replace(/'/g,'&#39;');return `<div class="cart-row"><img src="${p.image}" alt=""><div><h4>${escapeHTML(p.name)}</h4><small>${escapeHTML(Object.entries(x.options||{}).map(([k,v])=>k+': '+v).join(' · '))}</small><p>${money(lineUnitPrice(p,x))} each</p><div class="qty"><button onclick='changeQty(${p.id},-1,${JSON.stringify(JSON.stringify(x.options||{}))})'>−</button><span>${x.qty}</span><button onclick='changeQty(${p.id},1,${JSON.stringify(JSON.stringify(x.options||{}))})'>+</button></div></div><button class="remove" onclick='removeItem(${p.id},${JSON.stringify(JSON.stringify(x.options||{}))})'>Remove</button></div>`}).join(''):'<div class="empty">Your bag is empty.<br><br><a href="products.html" class="btn light" onclick="closeCart()">Explore the collection</a></div>';const c=document.getElementById('checkoutOpen');if(c)c.disabled=!cart.length;const pageCart=document.getElementById('cartPageItems');if(pageCart)pageCart.innerHTML=box?box.innerHTML:'';updateCheckoutTotals()}
window.addEventListener('lgsd-checkout-paid',()=>{cart=[];localStorage.removeItem('lgsd_cart');renderCart();});
function showToast(msg){const t=document.getElementById('toast');if(!t)return;t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function openCart(){document.getElementById('cartOverlay')?.classList.add('show')}function closeCart(){document.getElementById('cartOverlay')?.classList.remove('show')}
document.getElementById('cartOpen')?.addEventListener('click',openCart);document.getElementById('cartClose')?.addEventListener('click',closeCart);document.getElementById('cartOverlay')?.addEventListener('click',e=>{if(e.target.id==='cartOverlay')closeCart()});
document.getElementById('checkoutOpen')?.addEventListener('click',()=>{closeCart();document.getElementById('checkoutModal')?.classList.add('show')});document.getElementById('checkoutClose')?.addEventListener('click',()=>document.getElementById('checkoutModal')?.classList.remove('show'));
document.getElementById('checkoutPageOpen')?.addEventListener('click',()=>document.getElementById('checkoutModal')?.classList.add('show'));
const FORMSPREE_ENDPOINT='https://formspree.io/f/mdegyjeg';
document.querySelectorAll('.contact-form').forEach(form=>{
 form.action=FORMSPREE_ENDPOINT;
 form.method='post';
 const status=document.createElement('p');
 status.className='contact-submit-status';
 status.setAttribute('role','status');
 status.setAttribute('aria-live','polite');
 form.append(status);
 form.addEventListener('submit',async event=>{
  event.preventDefault();
  const submit=form.querySelector('[type="submit"]');
  const formData=new FormData(form);
  formData.append('_subject','Website contact form submission');
  if(submit)submit.disabled=true;
  status.textContent='Sending your message…';
  try{
   const response=await fetch(FORMSPREE_ENDPOINT,{method:'POST',headers:{Accept:'application/json'},body:formData});
   const result=await response.json();
   if(!response.ok)throw Error(result.errors?.map(error=>error.message).join(' ')||'Unable to send your message.');
   status.textContent='Thanks for contacting us. Your message has been sent.';
   form.reset();
  }catch(error){
   console.error('Contact form submission failed',error);
   status.textContent=error instanceof Error?error.message:'Unable to send your message. Please try again.';
  }finally{if(submit)submit.disabled=false;}
 });
});
document.getElementById('menuToggle')?.addEventListener('click',()=>document.getElementById('nav')?.classList.toggle('open'));
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');renderProducts()}));
document.getElementById('searchToggle')?.addEventListener('click',()=>{const q=prompt('Search products');if(q){const match=PRODUCTS.find(p=>p.name.toLowerCase().includes(q.toLowerCase()));if(match){location.href='products.html?search='+encodeURIComponent(q)}else showToast('No matching product found')}});
let cryptoWalletRequest=0;
document.querySelectorAll('.pay-option').forEach(el=>el.addEventListener('click',async()=>{
 const requestId=++cryptoWalletRequest;
 document.querySelectorAll('.pay-option').forEach(x=>{x.classList.remove('selected');x.setAttribute('aria-pressed','false');x.setAttribute('aria-checked','false')});
 el.classList.add('selected');el.setAttribute('aria-pressed','true');el.setAttribute('aria-checked','true');
 const selection=el.dataset.payment;
 const paypalInfo=document.getElementById('paypalInfo');
 const cryptoInfo=document.getElementById('cryptoInfo');
 const button=document.getElementById('placeOrder');
 if(paypalInfo)paypalInfo.hidden=selection!=='paypal';
 if(cryptoInfo)cryptoInfo.style.display=selection==='crypto'?'block':'none';
 if(selection==='paypal'){
  currentPayment='';
  if(button){button.disabled=true;button.textContent='PayPal unavailable'}
  return;
 }
 if(selection==='crypto'){
  currentPayment='';
  if(button){button.disabled=true;button.textContent='Loading Bitcoin wallet…'}
  const loading=document.getElementById('cryptoLoading');
  const details=document.getElementById('cryptoWalletDetails');
  if(loading){loading.hidden=false;loading.style.display='flex';loading.classList.remove('error');loading.innerHTML='<span class="loading-spinner" aria-hidden="true"></span>Preparing Bitcoin wallet…';}
  if(details)details.hidden=true;
  try{
   const response=await fetch('/api/payments/crypto-wallet',{cache:'no-store'});
   const result=await response.json();
   if(!response.ok)throw Error(result.error||'Unable to load the Bitcoin wallet.');
   if(requestId!==cryptoWalletRequest)return;
   const address=document.getElementById('cryptoWalletAddress');
   if(address)address.textContent=result.walletAddress;
   if(loading){loading.hidden=true;loading.style.display='none';}
   if(details)details.hidden=false;
   currentPayment='crypto';
   if(button){button.disabled=false;button.textContent='Continue with Bitcoin'}
  }catch(error){
   if(requestId!==cryptoWalletRequest)return;
   if(loading){loading.textContent=error instanceof Error?error.message:'Unable to load the Bitcoin wallet. Please choose another payment method.';loading.hidden=false;loading.style.display='flex';loading.classList.add('error');}
   if(button){button.disabled=true;button.textContent='Bitcoin wallet unavailable'}
   console.error('Bitcoin wallet could not be loaded',error);
  }
  return;
 }
 currentPayment='paystack';
 if(button){button.disabled=false;button.textContent='Continue with Paystack'}
}));
document.querySelectorAll('.tip-option').forEach(button=>button.addEventListener('click',()=>{const select=document.getElementById('tipChoice');if(!select)return;document.querySelectorAll('.tip-option').forEach(option=>{const selected=option===button;option.classList.toggle('selected',selected);option.setAttribute('aria-pressed',String(selected));option.setAttribute('aria-checked',String(selected));});select.value=button.dataset.tipChoice||'0';select.dispatchEvent(new Event('change',{bubbles:true}));}));
let appliedCouponCode='';
let checkoutQuoteTimer;
function quoteRequestBody(){return {items:cart.map(x=>({id:x.id,qty:x.qty,options:x.options||{}})),couponCode:appliedCouponCode||null,tipChoice:document.getElementById('tipChoice')?.value||'0',customTip:document.getElementById('otherTipAmount')?.value||'0'};}
async function refreshCheckoutQuote(reportCouponError=false){const form=document.getElementById('orderForm');if(!form)return;try{const response=await fetch('/api/checkout/quote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(quoteRequestBody())});const result=await response.json();if(!response.ok)throw Error(result.error||'Unable to validate checkout totals.');const set=(id,value)=>{const element=document.getElementById(id);if(element)element.textContent=money(value)};set('checkoutSubtotal',result.merchandiseSubtotal);set('videoAddonTotal',result.videoAddonSubtotal);const discount=document.getElementById('checkoutDiscount');if(discount)discount.textContent='-'+money(result.discountAmount);set('checkoutTip',result.tipAmount);set('checkoutTotal',result.totalAmount);const message=document.getElementById('couponMessage');if(message&&reportCouponError)message.textContent=appliedCouponCode?`Coupon ${appliedCouponCode} applied.`:'No coupon applied.';return result;}catch(error){if(reportCouponError){const message=document.getElementById('couponMessage');if(message)message.textContent=error.message;appliedCouponCode='';}return null;}}
function getTipAmount(subtotal){const choice=document.getElementById('tipChoice')?.value||'0';if(choice==='custom'||choice==='other')return Math.max(0,Number(document.getElementById('otherTipAmount')?.value)||0);return subtotal*(Math.max(0,Number(choice)||0)/100);}
function updateCheckoutTotals(){const merchandise=merchandiseSubtotal();const videoTotal=videoAddonSubtotal();const subtotal=merchandise+videoTotal;const tip=getTipAmount(subtotal);const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};set('checkoutSubtotal',money(merchandise));set('videoAddonTotal',money(videoTotal));set('checkoutDiscount','-'+money(0));set('checkoutTip',money(tip));set('checkoutTotal',money(subtotal+tip));clearTimeout(checkoutQuoteTimer);checkoutQuoteTimer=setTimeout(()=>refreshCheckoutQuote(),250);}
document.getElementById('tipChoice')?.addEventListener('change',()=>{const wrap=document.getElementById('otherTipWrap');if(wrap)wrap.hidden=document.getElementById('tipChoice').value!=='custom';updateCheckoutTotals();});
document.getElementById('otherTipAmount')?.addEventListener('input',updateCheckoutTotals);
document.getElementById('copyCryptoWallet')?.addEventListener('click',async()=>{const address=document.getElementById('cryptoWalletAddress')?.textContent;if(!address)return;try{await navigator.clipboard.writeText(address);showToast('Bitcoin address copied');}catch(error){console.error('Could not copy Bitcoin wallet address',error);showToast('Could not copy the address. Please select and copy it manually.');}});
document.getElementById('showCoupon')?.addEventListener('click',event=>{const box=document.getElementById('couponEntry');if(!box)return;box.hidden=!box.hidden;event.currentTarget.setAttribute('aria-expanded',String(!box.hidden));if(!box.hidden)document.getElementById('couponCode')?.focus();});
document.getElementById('applyCoupon')?.addEventListener('click',async()=>{const field=document.getElementById('couponCode');const msg=document.getElementById('couponMessage');const code=(field?.value||'').trim().toUpperCase();if(!code){if(msg)msg.textContent='Enter a coupon code.';return;}appliedCouponCode=code;const quote=await refreshCheckoutQuote(true);if(!quote)updateCheckoutTotals();});
document.getElementById('orderForm')?.addEventListener('submit',async e=>{e.preventDefault();if(!cart.length){showToast('Your bag is empty');return}if(!currentPayment){showToast('Choose a payment method before continuing');return}const button=document.getElementById('placeOrder');if(button)button.disabled=true;try{const customer=Object.fromEntries(new FormData(e.target).entries());const response=await fetch('/api/checkout/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({customer,items:cart.map(x=>({id:x.id,qty:x.qty,options:x.options||{}})),couponCode:appliedCouponCode||null,tipChoice:document.getElementById('tipChoice')?.value||'0',customTip:document.getElementById('otherTipAmount')?.value||'0',paymentMethod:currentPayment,cryptoCurrency:document.getElementById('cryptoCurrency')?.value||'BTC'})});const result=await response.json();if(!response.ok)throw Error(result.error||'Unable to start payment.');if(!result.redirectUrl)throw Error('The payment provider did not return a checkout link.');location.assign(result.redirectUrl);}catch(error){showToast(error.message||'Unable to start payment. Please try again.');if(button)button.disabled=false;}});
const yearElement=document.getElementById('year');if(yearElement)yearElement.textContent=new Date().getFullYear();

// Landing hero: automatically rotate the two supplied images every 15 seconds.
(()=>{const slides=[...document.querySelectorAll('.hero-slide')];const dots=[...document.querySelectorAll('.hero-dot')];if(slides.length<2)return;let active=0;let timer;const show=(index)=>{active=(index+slides.length)%slides.length;slides.forEach((slide,i)=>slide.classList.toggle('active',i===active));dots.forEach((dot,i)=>dot.classList.toggle('active',i===active));};const restart=()=>{clearInterval(timer);timer=setInterval(()=>show(active+1),15000)};dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);restart()}));restart();})();


// The homepage seasonal-greetings popup is the single promotional popup.

function saveWishlist(){localStorage.setItem('lgsd_wishlist',JSON.stringify(wishlist));renderWishlist();}
function addToWishlist(id){if(!wishlist.includes(id)){wishlist.push(id);saveWishlist();}}
function renderWishlist(){
 const grid=document.getElementById('wishlistGrid');if(!grid)return;
 const items=wishlist.map(id=>PRODUCTS.find(p=>p.id===id)).filter(Boolean);
 const empty=document.getElementById('wishlistEmpty');if(empty)empty.hidden=items.length>0;
 grid.innerHTML=items.map(p=>{const sale=currentPrice(p);return `<article class="product wishlist-card"><a class="product-image" href="product.html?id=${p.id}"><img src="${p.image}" alt="${escapeHTML(p.name)}"></a><div class="rating">★★★★★</div><h3><a href="product.html?id=${p.id}">${escapeHTML(p.name)}</a></h3><div class="price"><span class="ember-price">${money(sale)}</span></div><a class="btn light" href="product.html?id=${p.id}">View product</a><br><button class="wishlist-remove" type="button" data-remove-wishlist="${p.id}">Remove</button></article>`}).join('');
 grid.querySelectorAll('[data-remove-wishlist]').forEach(btn=>btn.addEventListener('click',()=>{wishlist=wishlist.filter(id=>id!==Number(btn.dataset.removeWishlist));saveWishlist();}));
 const move=document.getElementById('moveWishlistToBag');if(move)move.onclick=()=>{items.forEach(p=>addToCart(p.id,{}));location.href='cart.html';};
}
function initEmberPopup(){
 const popup=document.getElementById('emberPopup');if(!popup||Date.now()>=EMBER_END)return;
 const close=()=>{popup.classList.remove('show');popup.setAttribute('aria-hidden','true');sessionStorage.setItem('lgsd_ember_popup_closed','1');};
 const closeBtn=document.getElementById('emberPopupClose');if(closeBtn)closeBtn.addEventListener('click',close);
 popup.addEventListener('click',e=>{if(e.target===popup)close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&popup.classList.contains('show'))close();});
 const shop=document.getElementById('emberShopNow');
 if(shop)shop.addEventListener('click',()=>{PRODUCTS.forEach(p=>addToWishlist(p.id));location.href='wishlist.html';});
 if(!sessionStorage.getItem('lgsd_ember_popup_closed'))setTimeout(()=>{popup.classList.add('show');popup.setAttribute('aria-hidden','false');},850);
}
// Storefront card controls and customer-care assistant.
document.addEventListener('click',e=>{const w=e.target.closest('[data-card-wish]');if(w){addToWishlist(Number(w.dataset.cardWish));showToast('Added to wishlist');}const c=e.target.closest('[data-card-compare]');if(c){let list=JSON.parse(localStorage.getItem('lgsd_compare')||'[]');if(!list.includes(Number(c.dataset.cardCompare)))list.push(Number(c.dataset.cardCompare));localStorage.setItem('lgsd_compare',JSON.stringify(list.slice(-4)));showToast('Added to compare');}});
function initCustomerCare(){if(document.getElementById('customerCare'))return;const box=document.createElement('div');box.id='customerCare';box.innerHTML=`<button class="care-launch" type="button" aria-label="Open customer service">☏<span>How can we help?</span></button><section class="care-panel" hidden><header><div><b>Lovely Girl Support</b><small>We're here to help</small></div><button type="button" class="care-close" aria-label="Close">×</button></header><div class="care-messages" aria-live="polite"><p class="care-bot">Hi lovely! How can we help you today?</p><div class="care-topics"><button type="button">Product information</button><button type="button">Order & delivery</button><button type="button">Returns & exchanges</button><button type="button">Other question</button></div></div><form class="care-form" action="${FORMSPREE_ENDPOINT}" method="post"><input name="name" placeholder="Your name" required><input name="email" type="email" placeholder="Email address" required><textarea name="message" placeholder="Write your inquiry…" required></textarea><button class="btn" type="submit">Send inquiry</button><p class="care-submit-status" role="status" aria-live="polite"></p><small>We'll use your details only to respond to this inquiry.</small></form></section>`;document.body.appendChild(box);const panel=box.querySelector('.care-panel');box.querySelector('.care-launch').onclick=()=>panel.hidden=!panel.hidden;box.querySelector('.care-close').onclick=()=>panel.hidden=true;box.querySelectorAll('.care-topics button').forEach(b=>b.onclick=()=>{box.querySelector('[name=message]').value=b.textContent+': ';box.querySelector('[name=message]').focus();});const careForm=box.querySelector('.care-form');careForm.onsubmit=async e=>{e.preventDefault();const form=e.currentTarget;const submit=form.querySelector('[type="submit"]');const status=form.querySelector('.care-submit-status');const formData=new FormData(form);formData.append('_subject','Website chatbot inquiry');if(submit)submit.disabled=true;if(status)status.textContent='Sending your inquiry…';try{const response=await fetch(FORMSPREE_ENDPOINT,{method:'POST',headers:{Accept:'application/json'},body:formData});const result=await response.json();if(!response.ok)throw Error(result.errors?.map(error=>error.message).join(' ')||'Unable to send your inquiry.');if(status)status.textContent='Thanks! Your inquiry has been sent.';form.reset();}catch(error){console.error('Chatbot inquiry submission failed',error);if(status)status.textContent=error instanceof Error?error.message:'Unable to send your inquiry. Please try again.';}finally{if(submit)submit.disabled=false;}};}
document.addEventListener('DOMContentLoaded',initCustomerCare);if(document.readyState!=='loading')initCustomerCare();
