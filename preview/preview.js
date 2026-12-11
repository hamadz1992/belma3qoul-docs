/* Interactive browser-only demo for the exact BazaarKolchi Android markup.
   No Supabase, Android bridge, real customer data, or business writes are used. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const demo={
 products:[['زيت المائدة 5 لتر','950','24'],['سكر أبيض 1 كغ','120','8'],['قهوة 250 غ','430','37'],['حليب 1 لتر','140','0']],
 customers:[['أحمد بن عمر','0550123456','0'],['سميرة قادري','0661234567','0'],['محمد صالح','0770987654','3250']],
 sales:[['V-1024','أحمد بن عمر','2140 دج'],['V-1023','سميرة قادري','1380 دج']],
 expenses:[['نقل السلع','مصاريف النقل','700 دج'],['كهرباء','فواتير','1200 دج']],
 cart:[], invoices:[]
};
let current='homeScreen';
function toast(message){let el=$('previewToast');if(!el){el=document.createElement('div');el.id='previewToast';el.className='status';document.body.append(el)}el.textContent=message;el.classList.add('show');el.style.display='block';clearTimeout(window.__previewToast);window.__previewToast=setTimeout(()=>{el.style.display='none';el.classList.remove('show')},2600)}
function go(id){if(!$(id)){toast('هذا القسم غير متاح في المعاينة');return}document.querySelectorAll('.screen').forEach(x=>x.hidden=x.id!==id);current=id;window.scrollTo({top:0,behavior:'smooth'});document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x.dataset.tab===id))}
function card(title,detail,action){return '<button type="button" class="demoRow" data-demo-action="'+action+'"><b>'+title+'</b><small>'+detail+'</small></button>'}
const favoriteProductIds=new Set([0,2]);
function renderProducts(){
 const html=demo.products.map((p,i)=>'<div class="previewProductRow">'+card(p[0],p[1]+' دج • المخزون '+p[2],'product:'+i)+'<button class="previewFavoriteToggle '+(favoriteProductIds.has(i)?'active':'')+'" type="button" data-favorite-product="'+i+'" aria-label="تبديل المفضلة">'+(favoriteProductIds.has(i)?'★':'☆')+'</button></div>').join('');
 ['productsListInventory','barcodeLabelProducts'].forEach(id=>{if($(id))$(id).innerHTML=html||'<p class="subtle">لا توجد منتجات.</p>'});
 renderFavoriteProducts();
}
function renderFavoriteProducts(){
 const el=$('favoriteProducts');if(!el)return;
 const rows=demo.products.map((p,i)=>({p,i})).filter(x=>favoriteProductIds.has(x.i));
 const count=$('favoriteProductsCount');if(count)count.textContent=String(rows.length);
 el.innerHTML=rows.map(({p,i})=>'<button class="favoriteProductChip" type="button" data-demo-action="product:'+i+'"><span>'+p[0]+'</span><b>'+p[1]+' دج</b><i aria-hidden="true">+</i></button>').join('')||'<p class="subtle">لا توجد سلع مفضلة. أضفها من نجمة المنتج.</p>';
}
function renderProductSearchResults(query){
 const el=$('productSearchResults');if(!el)return;
 const q=String(query||'').trim().toLocaleLowerCase('ar');
 if(!q){el.innerHTML='';el.hidden=true;return}
 const matches=demo.products.map((p,i)=>({p,i})).filter(({p})=>p.some(value=>String(value).toLocaleLowerCase('ar').includes(q)));
 if(!matches.length){el.innerHTML='<p class="empty">لا توجد منتجات مطابقة.</p>';el.hidden=false;return}
 const esc=value=>String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 el.innerHTML=matches.map(({p,i})=>'<button type="button" class="productRow" data-search-product="'+i+'"><span class="productRowName">'+esc(p[0])+'</span><span class="productRowPrice">'+esc(p[1])+' دج</span><span class="productRowStock '+(Number(p[2])>0?'available':'low')+'">المخزون: '+esc(p[2])+'</span></button>').join('');
 el.hidden=false;
}
function renderCustomers(){const html=demo.customers.map((p,i)=>card(p[0],p[1]+' • الرصيد '+p[2]+' دج','customer:'+i)).join('');if($('customersList'))$('customersList').innerHTML=html}
function renderSales(){const rows=[...demo.sales,...demo.invoices];if($('salesManagementList'))$('salesManagementList').innerHTML=rows.map(x=>card(x[0],x[1]+' • '+x[2],'sale')).join('');if($('todayInvoicesList'))$('todayInvoicesList').innerHTML=rows.map(x=>card(x[0],x[1]+' • '+x[2],'sale')).join('');if($('invoiceCountLabel'))$('invoiceCountLabel').textContent=rows.length;if($('todayInvoiceCount'))$('todayInvoiceCount').textContent=rows.length}
function renderExpenses(){if($('expensesList'))$('expensesList').innerHTML=demo.expenses.map(x=>card(x[0],x[1]+' • '+x[2],'expense')).join('')}
function renderCart(){if($('cartList'))$('cartList').innerHTML=demo.cart.map((p,i)=>'<article class="previewCartItem"><div class="previewCartProduct"><span>اسم المنتج</span><strong>'+p[0]+'</strong></div><div class="previewCartMetric previewCartQuantity"><span>الكمية</span><div class="cartQuantityControl"><button type="button" class="cartQtyBtn" data-cart-qty="-1" data-cart-index="'+i+'" aria-label="تقليل الكمية">−</button><input class="cartQuantityInput" type="number" min="1" step="1" inputmode="numeric" value="'+p[2]+'" data-cart-quantity="'+i+'" aria-label="كمية '+p[0]+'"><button type="button" class="cartQtyBtn" data-cart-qty="1" data-cart-index="'+i+'" aria-label="زيادة الكمية">＋</button></div></div><div class="previewCartMetric"><span>السعر</span><strong>'+Number(p[1]).toFixed(2)+' دج</strong></div></article>').join('');if($('cartEmpty'))$('cartEmpty').hidden=demo.cart.length>0;if($('cartCount'))$('cartCount').textContent=demo.cart.reduce((n,p)=>n+p[2],0);if($('cartTotal'))$('cartTotal').textContent=demo.cart.reduce((n,p)=>n+Number(p[1])*p[2],0).toFixed(2)}
function refresh(){renderProducts();renderCustomers();renderSales();renderExpenses();renderCart();if($('statProducts'))$('statProducts').textContent=demo.products.length;if($('statCustomers'))$('statCustomers').textContent=demo.customers.length;if($('statLowStock'))$('statLowStock').textContent=demo.products.filter(p=>Number(p[2])<10).length;if($('statSales'))$('statSales').textContent='12,450.00';if($('reportNetSales'))$('reportNetSales').textContent='12,450 دج';if($('reportNetProfit'))$('reportNetProfit').textContent='5,250 دج';if($('reportExpenses'))$('reportExpenses').textContent='1,900 دج';if($('inventoryCount'))$('inventoryCount').textContent=demo.products.length}
function ask(label,placeholder=''){return window.prompt(label,placeholder)}
function addProduct(){const name=ask('اسم السلعة');if(!name)return;const price=ask('سعر البيع بالدينار','100');if(price===null)return;demo.products.push([name,price,'1']);refresh();toast('أضيفت السلعة إلى بيانات المعاينة فقط')}
function addCustomer(){const name=ask('اسم العميل');if(!name)return;const phone=ask('رقم الهاتف','');demo.customers.push([name,phone||'—','0']);refresh();toast('أضيف العميل إلى بيانات المعاينة فقط')}
function openPayment(){if(!demo.cart.length){toast('أضف سلعة إلى السلة أولاً');return}if($('paymentModal'))$('paymentModal').hidden=false;else toast('السلة جاهزة: '+$('cartTotal')?.textContent+' دج')}
function completeSale(){if(!demo.cart.length){toast('السلة فارغة');return}const total=demo.cart.reduce((n,p)=>n+Number(p[1])*p[2],0);const id='DEMO-'+(1025+demo.invoices.length);demo.invoices.unshift([id,'زبون تجريبي',total.toFixed(2)+' دج']);demo.sales.unshift([id,'زبون تجريبي',total.toFixed(2)+' دج']);demo.cart=[];if($('paymentModal'))$('paymentModal').hidden=true;refresh();toast('تم تسجيل بيع تجريبي محلياً فقط');go('salesManagementScreen')}
function openOverlay(id){if($(id))$(id).hidden=false}
function closeOverlays(){['paymentModal','quantityModal','scannerModal','notificationsPanel','favoritesModal','directAmountModal'].forEach(id=>{if($(id))$(id).hidden=true})}
function bind(){document.addEventListener('click',e=>{
 const tab=e.target.closest('[data-tab]');if(tab){e.preventDefault();go(tab.dataset.tab);return}
 const searchProduct=e.target.closest('[data-search-product]');if(searchProduct){const p=demo.products[Number(searchProduct.dataset.searchProduct)];if(p){demo.cart.push([p[0],p[1],1]);const input=$('productSearch');if(input)input.value='';renderProductSearchResults('');renderCart();toast('أضيف '+p[0]+' إلى السلة التجريبية')}return}
 const favoriteToggle=e.target.closest('[data-favorite-product]');if(favoriteToggle){const index=Number(favoriteToggle.dataset.favoriteProduct);if(favoriteProductIds.has(index))favoriteProductIds.delete(index);else favoriteProductIds.add(index);renderProducts();toast(favoriteProductIds.has(index)?'أضيفت السلعة إلى المفضلة':'أزيلت السلعة من المفضلة');return}
 const row=e.target.closest('[data-demo-action]');if(row){const a=row.dataset.demoAction;if(a.startsWith('product:')){const p=demo.products[Number(a.split(':')[1])];demo.cart.push([p[0],p[1],1]);renderCart();toast('أضيف '+p[0]+' إلى السلة التجريبية')}else if(a.startsWith('customer:')){const p=demo.customers[Number(a.split(':')[1])];if($('saleCustomer'))$('saleCustomer').value=p[0];toast('تم اختيار '+p[0]+' في المعاينة')}else toast('سجل تجريبي للعرض فقط');return}
 const qtyButton=e.target.closest('[data-cart-qty]');if(qtyButton){const index=Number(qtyButton.dataset.cartIndex);const item=demo.cart[index];if(item){item[2]=Math.max(1,Number(item[2]||1)+Number(qtyButton.dataset.cartQty));renderCart()}return}
 const b=e.target.closest('button');if(!b)return;const id=b.id;
 if(id==='addDirectAmountBtn'){openOverlay('directAmountModal');if($('directAmountValue'))$('directAmountValue').focus();return}
 if(id==='closeDirectAmountBtn'){closeOverlays();return}
 if(id==='saveDirectAmountBtn'){const amount=Number($('directAmountValue')?.value);if(!Number.isFinite(amount)||amount<=0){toast('أدخل مبلغاً صحيحاً أكبر من صفر');$('directAmountValue')?.focus();return}const raw=$('directAmountLabel')?.value?.trim()||'مبلغ مباشر';const label=raw.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));demo.cart.push([label,amount.toFixed(2),1]);if($('directAmountValue'))$('directAmountValue').value='';if($('directAmountLabel'))$('directAmountLabel').value='مبلغ مباشر';closeOverlays();renderCart();toast('تمت إضافة المبلغ المباشر إلى السلة');return}
 if(id==='toggleFavoriteProductsBtn'){e.preventDefault();e.stopPropagation();renderFavoriteProducts();openOverlay('favoritesModal');const panel=$('favoriteProducts');if(panel){panel.hidden=false;panel.style.setProperty('display','grid','important')}b.setAttribute('aria-expanded','true');return}
 if(id==='closeFavoritesBtn'){closeOverlays();const trigger=$('toggleFavoriteProductsBtn');if(trigger)trigger.setAttribute('aria-expanded','false');return}
 const map={homeInvoicesBtn:'todayInvoicesScreen',todayInvoicesBtn:'todayInvoicesScreen',invoiceBackBtn:'saleScreen',invoiceDetailBackBtn:'todayInvoicesScreen',continueSaleBtn:'saleScreen',moreSalesBtn:'salesManagementScreen',moreReportsBtn:'reportsScreen',moreMovementsBtn:'inventoryMovementsScreen',refreshCustomersBtn:'customersScreen',refreshInventoryBtn:'inventoryScreen',refreshReportsBtn:'reportsScreen',refreshInventoryHistoryBtn:'inventoryHistoryScreen',refreshMovementsBtn:'inventoryMovementsScreen',refreshSalesManagementBtn:'salesManagementScreen',refreshCatalogBtn:'catalogScreen',refreshBarcodeLabelsBtn:'barcodeLabelsScreen',refreshConnectionBtn:'connectionScreen',refreshSettingsBtn:'settingsScreen',refreshUsersBtn:'usersScreen',refreshPermissionsBtn:'permissionsScreen',refreshBackupBtn:'backupScreen',refreshSuppliersBtn:'suppliersScreen',customerDetailBackBtn:'customersScreen'};
 if(map[id]){refresh();go(map[id]);toast('تم تحديث بيانات العرض التجريبية');return}
 if(id==='addProductBtn'){addProduct();return}if(id==='productSaveBtn'){const n=$('productName')?.value?.trim();if(!n){toast('اكتب اسم السلعة أولاً');return}demo.products.push([n,$('productSale')?.value||'0',$('productStock')?.value||'0']);refresh();go('inventoryScreen');toast('حُفظت السلعة في المعاينة فقط');return}
 if(id==='newCustomerBtn'){addCustomer();return}if(id==='saleBtn'){openPayment();return}if(id==='confirmSaleBtn'){completeSale();return}
 if(id==='clearCartBtn'){demo.cart=[];renderCart();toast('تم إفراغ السلة التجريبية');return}
 if(id==='paymentBtn'){toast('تم تسجيل دفعة تجريبية فقط');return}if(id==='expenseBtn'){const n=$('expenseDescription')?.value?.trim()||'مصروف تجريبي';const v=$('expenseAmount')?.value||'0';demo.expenses.unshift([n,'مصروف',v+' دج']);renderExpenses();toast('أضيف المصروف للمعاينة فقط');return}
 if(id==='addCategoryBtn'){const n=ask('اسم التصنيف');if(n){if($('categoriesList'))$('categoriesList').insertAdjacentHTML('beforeend',card(n,'تصنيف تجريبي','category'));toast('أضيف التصنيف محلياً')}return}
 if(id==='addUnitBtn'){const n=ask('اسم الوحدة');if(n&&$('unitsList'))$('unitsList').insertAdjacentHTML('beforeend',card(n,'وحدة تجريبية','unit'));return}
 if(id==='syncBtn'||id.startsWith('refresh')){refresh();toast('المعاينة تستخدم بيانات تجريبية ولا تتصل بالسحابة');return}
 if(id==='notificationsBtn'){openOverlay('notificationsPanel');return}
 if(id==='closeNotificationsBtn'||id==='closePaymentBtn'||id==='closeQuantityBtn'||id==='closeScannerBtn'){closeOverlays();return}
 if(id==='barcodeBtn'||id==='productBarcodeScanBtn'){openOverlay('scannerModal');return}
 if(id==='saveQuantityBtn'){closeOverlays();toast('تم تحديث كمية تجريبية');return}
 if(id==='removeCartItemBtn'){demo.cart.pop();renderCart();closeOverlays();return}
 if(id==='logoutBtn'){toast('تسجيل الخروج غير مفعّل في المعاينة');return}
 if(id==='saveSettingsBtn'||id==='savePrintSettingsMobile'||id==='saveStagnantBtn'||id==='saveZakatBtn'||id==='savePermissionsBtn'||id==='saveBackupScheduleBtn'||id==='saveUserBtn'){toast('تم حفظ الإعدادات في وضع المعاينة فقط');return}
 if(id==='resetMobileModulesBtn'){['backup','movements','print'].forEach(k=>{const x=$('show'+k[0].toUpperCase()+k.slice(1)+'Module');if(x)x.checked=true});applyVisibility();toast('تم إظهار جميع الأقسام');return}
 if(id==='uiDesignProfessional'||id==='uiDesignSimple'){const theme=id==='uiDesignSimple'?'simple':'professional';document.documentElement.dataset.uiDesign=theme;try{localStorage.setItem('bazaar_mobile_ui_design_v1',theme)}catch{};if($('uiDesignStatus'))$('uiDesignStatus').textContent=theme==='simple'?'التصميم البسيط مفعّل على هذا الهاتف.':'التصميم الاحترافي مفعّل على هذا الهاتف.';toast('تم تبديل تصميم المعاينة');return}
 if(id==='exportProductsBtn'||id==='exportReportsMobile'||id==='exportInventoryHistoryBtn'||id==='exportInventoryMovementsBtn'||id==='exportUsersBtn'||id==='exportSuppliersBtn'||id==='exportSupplierLedgerBtn'||id==='exportZakatBtn'||id==='exportStocktakeBtn'){toast('التصدير الحقيقي غير متاح في المعاينة');return}
 if(id==='printInvoiceBtn'||id==='saveInvoicePdfBtn'||id==='printLatestInvoiceBtn'||id==='openBarcodeLabelsPrintBtn'||id==='printZakatBtn'||id==='printStocktakeBtn'){toast('الطباعة وPDF غير متاحين في المعاينة');return}
 if(id){toast('تفاعل تجريبي: '+(b.textContent||id).trim().slice(0,70))}
 });
 document.addEventListener('input',e=>{if(e.target.id==='productSearch'){renderProductSearchResults(e.target.value);return}if(e.target.id==='inventorySearch'||e.target.id==='customerSearch'||e.target.id==='invoiceSearch'||e.target.id==='salesManagementSearch'||e.target.id==='expenseSearchMobile'){const q=e.target.value.trim().toLowerCase();document.querySelectorAll('.demoRow').forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(q))}});
 document.addEventListener('change',e=>{const quantityInput=e.target.closest('[data-cart-quantity]');if(quantityInput){const index=Number(quantityInput.dataset.cartQuantity);const item=demo.cart[index];if(item){const next=Math.floor(Number(quantityInput.value));item[2]=Number.isFinite(next)&&next>0?next:1;renderCart()}return}if(['showBackupModule','showMovementsModule','showPrintModule'].includes(e.target.id))applyVisibility()});
}
function applyVisibility(){[['showBackupModule','backupScreen'],['showMovementsModule','inventoryMovementsScreen'],['showPrintModule','printScreen']].forEach(([control,screen])=>{const c=$(control);document.querySelectorAll('[data-tab="'+screen+'"]').forEach(x=>x.hidden=!!c&&!c.checked);if(c===null)return});}
function start(){document.documentElement.dataset.uiDesign=localStorage.getItem('bazaar_mobile_ui_design_v1')||'professional';const favoritePanel=$('favoriteProducts');if(favoritePanel){favoritePanel.hidden=true;favoritePanel.style.setProperty('display','none','important')}const favoriteToggle=$('toggleFavoriteProductsBtn');if(favoriteToggle){favoriteToggle.setAttribute('aria-expanded','false');const icon=favoriteToggle.querySelector('.favoriteStripToggle');if(icon)icon.textContent='⌄'}if($('appView'))$('appView').hidden=false;document.querySelectorAll('.screen').forEach(x=>x.hidden=x.id!=='homeScreen');refresh();bind();applyVisibility();if($('online'))$('online').textContent='وضع المعاينة';if($('userLabel'))$('userLabel').textContent='حساب تجريبي';if($('shopNameLabel'))$('shopNameLabel').textContent='بزار كل شيء بالمعقول';if($('connectionModeLabel'))$('connectionModeLabel').textContent='معاينة محلية';if($('notificationsPanel'))$('notificationsPanel').hidden=true;}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

/* Tap ripple feedback for dynamically rendered Android buttons. */
(function installBazaarButtonRipples(){
  if(window.__bazaarButtonRipplesInstalled)return;
  window.__bazaarButtonRipplesInstalled=true;
  document.addEventListener('pointerdown',event=>{
    const button=event.target.closest?.('.appShell button');
    if(!button||button.disabled||button.dataset.noRipple!==undefined)return;
    const rect=button.getBoundingClientRect();
    const size=Math.ceil(Math.max(rect.width,rect.height)*2.15);
    const wave=document.createElement('span');wave.className='bkRippleWave';
    button.querySelectorAll(':scope > .bkRippleWave').forEach(node=>node.remove());
    button.style.setProperty('--bk-ripple-x',(event.clientX-rect.left)+'px');
    button.style.setProperty('--bk-ripple-y',(event.clientY-rect.top)+'px');
    button.style.setProperty('--bk-ripple-size',size+'px');
    wave.addEventListener('animationend',()=>wave.remove(),{once:true});button.appendChild(wave);
  },{passive:true});
})();
