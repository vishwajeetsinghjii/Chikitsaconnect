 // Simple pharmacy inventory app using localStorage
    const STORAGE_KEY = 'pharmacy_inventory_v1';

    // DOM
    const productsTbody = document.getElementById('productsTbody');
    const productForm = document.getElementById('productForm');
    const nameIn = document.getElementById('name');
    const barcodeIn = document.getElementById('barcode');
    const categoryIn = document.getElementById('category');
    const stockIn = document.getElementById('stock');
    const priceIn = document.getElementById('price');
    const expiryIn = document.getElementById('expiry');
    const searchIn = document.getElementById('search');
    const filterCategory = document.getElementById('filterCategory');
    const summary = document.getElementById('summary');
    const lowCount = document.getElementById('lowCount');

    const exportBtn = document.getElementById('exportBtn');
    const clearBtn = document.getElementById('clearBtn');
    const addSample = document.getElementById('addSample');
    const restockAll = document.getElementById('restockAll');
    const removeExpired = document.getElementById('removeExpired');

    let products = load();
    let editId = null;

    // render
    function render(){
      const q = (searchIn.value||'').trim().toLowerCase();
      const cat = filterCategory.value;
      productsTbody.innerHTML = '';
      let total = 0; let low = 0;
      const now = new Date();

      const filtered = products.filter(p => {
        if(cat && p.category !== cat) return false;
        if(!q) return true;
        return (p.name||'').toLowerCase().includes(q) || (p.barcode||'').toLowerCase().includes(q);
      });

      if(filtered.length === 0){
        productsTbody.innerHTML = '<tr><td colspan="7" class="empty">No products found — add one from the form</td></tr>';
      } else {
        filtered.forEach(p => {
          const tr = document.createElement('tr');
          const expDate = p.expiry ? new Date(p.expiry) : null;
          const isExpired = expDate && expDate < now;
          const lowStock = p.stock <= 5;

          tr.innerHTML = `
            <td><strong>${escapeHtml(p.name)}</strong></td>
            <td>${escapeHtml(p.barcode||'—')}</td>
            <td>${escapeHtml(p.category||'—')}</td>
            <td>${p.stock} ${lowStock?'<span class="badge low">Low</span>':''} ${isExpired?'<span class="badge" title="Expired">⛔</span>':''}</td>
            <td>₹${(+p.price).toFixed(2)}</td>
            <td>${p.expiry||'—'}</td>
            <td class="actions">
              <button onclick="editProduct('${p.id}')">Edit</button>
              <button onclick="deleteProduct('${p.id}')" class="ghost">Delete</button>
            </td>
          `;

          productsTbody.appendChild(tr);
          total += p.stock * (+p.price);
          if(lowStock) low++;
        });
      }

      summary.textContent = `${products.length} items • Total value ₹${total.toFixed(2)}`;
      lowCount.textContent = low>0 ? `${low} low-stock` : '';
      populateFilter();
      save();
    }

    // helper: escape html
    function escapeHtml(s){ return String(s||'').replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;" }[c])); }

    // load/save
    function load(){
      try{
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      }catch(e){return []}
    }
    function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); }

    // CRUD
    function addProduct(obj){ products.push(obj); render(); }
    function updateProduct(id, patch){ const i = products.findIndex(p=>p.id===id); if(i>-1) products[i]=Object.assign({},products[i],patch); render(); }
    function deleteProduct(id){ if(!confirm('Delete this product?')) return; products = products.filter(p=>p.id!==id); render(); }

    window.deleteProduct = deleteProduct; // expose for inline onclick
    window.editProduct = (id)=>{
      const p = products.find(x=>x.id===id); if(!p) return;
      editId = id;
      nameIn.value = p.name; barcodeIn.value = p.barcode||''; categoryIn.value = p.category||'';
      stockIn.value = p.stock; priceIn.value = p.price; expiryIn.value = p.expiry||'';
      saveBtn.textContent = 'Update product';
    }

    // form submit
    const saveBtn = document.getElementById('saveBtn');
    productForm.addEventListener('submit', e=>{
      e.preventDefault();
      const item = {
        id: editId || 'p_'+Date.now(),
        name: nameIn.value.trim(),
        barcode: barcodeIn.value.trim(),
        category: categoryIn.value.trim(),
        stock: Math.max(0, parseInt(stockIn.value||0)),
        price: parseFloat(priceIn.value||0).toFixed(2),
        expiry: expiryIn.value || ''
      };
      if(!item.name){ alert('Name is required'); return; }
      if(editId){ updateProduct(editId, item); editId = null; saveBtn.textContent = 'Save product'; }
      else addProduct(item);
      productForm.reset();
    });

    document.getElementById('resetBtn').addEventListener('click', ()=>{ editId = null; saveBtn.textContent='Save product'; productForm.reset(); });

    // search/filter
    [searchIn, filterCategory].forEach(el=>el.addEventListener('input', render));

    function populateFilter(){
      const cats = Array.from(new Set(products.map(p=>p.category).filter(Boolean))).sort();
      const current = filterCategory.value;
      filterCategory.innerHTML = '<option value="">All categories</option>' + cats.map(c=>`<option value="${escapeHtml(c)}" ${c===current? 'selected':''}>${escapeHtml(c)}</option>`).join('');
    }

    // export CSV
    exportBtn.addEventListener('click', ()=>{
      if(products.length===0){ alert('No products to export'); return; }
      const rows = [['Name','Barcode','Category','Stock','Price','Expiry']];
      products.forEach(p=>rows.push([p.name,p.barcode||'',p.category||'',p.stock,p.price,p.expiry||'']));
      const csv = rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], {type:'text/csv'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href=url; a.download='pharmacy_inventory.csv'; a.click(); URL.revokeObjectURL(url);
    });

    // clear data
    clearBtn.addEventListener('click', ()=>{ if(confirm('Clear all inventory data?')){ products=[]; render(); } });

    // quick actions
    addSample.addEventListener('click', ()=>{
      const sample = [
        {id:'p_amox',name:'Amoxicillin 500mg',barcode:'AMX500',category:'Antibiotic',stock:12,price:'45.00',expiry:'2026-02-15'},
        {id:'p_par',name:'Paracetamol 500mg',barcode:'PAR500',category:'Analgesic',stock:30,price:'10.00',expiry:'2027-08-10'},
        {id:'p_asp',name:'Aspirin 75mg',barcode:'ASP75',category:'Analgesic',stock:3,price:'20.00',expiry:'2024-10-01'},
      ];
      // merge (avoid id conflict)
      sample.forEach(s=>{ if(!products.find(p=>p.id===s.id)) products.push(s); });
      render();
    });

    restockAll.addEventListener('click', ()=>{ products.forEach(p=>{ if(p.stock<=5) p.stock = 20; }); render(); });
    removeExpired.addEventListener('click', ()=>{
      const now = new Date();
      const before = products.length;
      products = products.filter(p=>{ if(!p.expiry) return true; return new Date(p.expiry) >= now; });
      render();
      alert(`${before - products.length} expired items removed`);
    });

    // initialize
    render();

    // keyboard shortcut: / to focus search
    window.addEventListener('keydown', e=>{ if(e.key ==='/'){ e.preventDefault(); searchIn.focus(); } });
