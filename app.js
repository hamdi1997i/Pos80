// Simple SPA POS Caisse - localStorage based

const StorageKeys = {
	products: 'pos.products.v1',
	receipts: 'pos.receipts.v1',
	settings: 'pos.settings.v1',
	cart: 'pos.cart.v1'
};

const defaultSettings = {
	currency: '€',
	allowNegativeStock: false,
	lowStockAlertEnabled: true,
	lowStockThreshold: 3,
	receipt: { fontSize: 12, logoDataUrl: '', margin: 8 }
};

function readStorage(key, fallback) {
	try {
		const raw = localStorage.getItem(key);
		return raw ? JSON.parse(raw) : fallback;
	} catch (e) {
		console.error('readStorage', key, e);
		return fallback;
	}
}

function writeStorage(key, value) {
	localStorage.setItem(key, JSON.stringify(value));
}

function getSettings() {
	const s = readStorage(StorageKeys.settings, null);
	if (!s) {
		writeStorage(StorageKeys.settings, defaultSettings);
		return defaultSettings;
	}
	return { ...defaultSettings, ...s, receipt: { ...defaultSettings.receipt, ...(s.receipt||{}) } };
}

function setSettings(s) { writeStorage(StorageKeys.settings, s); }

function getProducts() { return readStorage(StorageKeys.products, []); }
function setProducts(list) { writeStorage(StorageKeys.products, list); }

function getCart() { return readStorage(StorageKeys.cart, []); }
function setCart(list) { writeStorage(StorageKeys.cart, list); }

function getReceipts() { return readStorage(StorageKeys.receipts, []); }
function setReceipts(list) { writeStorage(StorageKeys.receipts, list); }

function formatMoney(value) {
	const { currency } = getSettings();
	return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: currency === '€' ? 'EUR' : currency }).format(value);
}

function uid() { return Math.random().toString(36).slice(2) + Date.now().toString(36); }

// Routing
const routes = {
	'/home': renderHome,
	'/products': renderProducts,
	'/history': renderHistory,
	'/stock': renderStock,
	'/settings': renderSettings,
	'/reports': renderReports
};

function navigate(path) {
	window.location.hash = `#${path}`;
}

window.addEventListener('hashchange', () => {
	mount();
});

document.addEventListener('DOMContentLoaded', () => {
	// Seed demo products on first run
	if (getProducts().length === 0) {
		setProducts([
			{ id: uid(), name: 'Produit A', price: 10, stock: 10, imageDataUrl: '' },
			{ id: uid(), name: 'Produit B', price: 15, stock: 12, imageDataUrl: '' },
			{ id: uid(), name: 'Produit C', price: 8, stock: 20, imageDataUrl: '' },
			{ id: uid(), name: 'Produit D', price: 12, stock: 15, imageDataUrl: '' },
			{ id: uid(), name: 'Produit E', price: 20, stock: 6, imageDataUrl: '' },
			{ id: uid(), name: 'Produit F', price: 5, stock: 30, imageDataUrl: '' }
		]);
	}
	if (!location.hash) navigate('/home');
	mount();
});

function mount() {
	const app = document.getElementById('app');
	const path = location.hash.replace('#', '') || '/home';
	const view = routes[path] || renderHome;
	app.innerHTML = '';
	view(app);
}

// Views
function renderHome(root) {
	const products = getProducts();
	const cart = getCart();

	const container = document.createElement('div');
	container.className = 'row';

	const left = document.createElement('div');
	left.style.flex = '3';
	left.innerHTML = `
		<h2 class="section-title">Accueil</h2>
		<div class="grid" id="product-grid"></div>
	`;

	const right = document.createElement('div');
	right.style.flex = '2';
	right.innerHTML = `
		<div class="panel">
			<div class="row" style="justify-content: space-between; align-items: center;">
				<h3>Panier</h3>
				<button class="btn" id="clear-cart">Vider</button>
			</div>
			<table>
				<thead>
					<tr><th>Produit</th><th>Qté</th><th>Prix</th><th>Total</th><th></th></tr>
				</thead>
				<tbody id="cart-body"></tbody>
			</table>
			<div class="row" style="justify-content: flex-end; margin-top: 10px; gap: 12px;">
				<div id="cart-total" class="section-title"></div>
				<button class="btn primary" id="checkout">Générer reçu</button>
			</div>
		</div>
	`;

	container.appendChild(left);
	container.appendChild(right);
	root.appendChild(container);

	const grid = left.querySelector('#product-grid');
	products.forEach(p => {
		const card = document.createElement('div');
		card.className = 'card';
		card.innerHTML = `
			${p.imageDataUrl ? `<img src="${p.imageDataUrl}" alt="${p.name}" />` : ''}
			<h3>${p.name}</h3>
			<div class="row"><span class="price">${formatMoney(p.price)}</span><span class="spacer"></span><span class="muted">Stock: ${p.stock}</span></div>
			<button class="btn" data-add="${p.id}">Ajouter</button>
		`;
		grid.appendChild(card);
	});

	function refreshCart() {
		const settings = getSettings();
		const tbody = right.querySelector('#cart-body');
		tbody.innerHTML = '';
		const items = getCart();
		let total = 0;
		items.forEach(item => {
			const product = getProducts().find(pr => pr.id === item.productId);
			const lineTotal = item.quantity * product.price;
			total += lineTotal;
			const tr = document.createElement('tr');
			tr.innerHTML = `
				<td>${product.name}</td>
				<td>
					<div class="row">
						<button class="btn" data-dec="${item.productId}">-</button>
						<span>${item.quantity}</span>
						<button class="btn" data-inc="${item.productId}">+</button>
					</div>
				</td>
				<td>${formatMoney(product.price)}</td>
				<td>${formatMoney(lineTotal)}</td>
				<td><button class="btn danger" data-remove="${item.productId}">Supprimer</button></td>
			`;
			tbody.appendChild(tr);
		});
		right.querySelector('#cart-total').textContent = `Total: ${formatMoney(total)}`;
	}

	refreshCart();

	grid.addEventListener('click', (e) => {
		const btn = e.target.closest('button[data-add]');
		if (!btn) return;
		const id = btn.getAttribute('data-add');
		const productsNow = getProducts();
		const product = productsNow.find(p => p.id === id);
		const settings = getSettings();
		const cartNow = getCart();
		const existing = cartNow.find(ci => ci.productId === id);
		const qtyInCart = existing ? existing.quantity : 0;
		if (!settings.allowNegativeStock && qtyInCart >= product.stock) {
			alert('Stock insuffisant');
			return;
		}
		if (existing) existing.quantity += 1; else cartNow.push({ productId: id, quantity: 1 });
		setCart(cartNow);
		refreshCart();
	});

	right.addEventListener('click', (e) => {
		const inc = e.target.closest('button[data-inc]');
		const dec = e.target.closest('button[data-dec]');
		const rem = e.target.closest('button[data-remove]');
		if (inc) {
			const id = inc.getAttribute('data-inc');
			const cartNow = getCart();
			const item = cartNow.find(ci => ci.productId === id);
			const product = getProducts().find(p => p.id === id);
			const settings = getSettings();
			if (!settings.allowNegativeStock && item.quantity >= product.stock) {
				alert('Stock insuffisant');
				return;
			}
			item.quantity += 1;
			setCart(cartNow);
			refreshCart();
		}
		if (dec) {
			const id = dec.getAttribute('data-dec');
			const cartNow = getCart();
			const item = cartNow.find(ci => ci.productId === id);
			item.quantity -= 1;
			if (item.quantity <= 0) cartNow.splice(cartNow.indexOf(item), 1);
			setCart(cartNow);
			refreshCart();
		}
		if (rem) {
			const id = rem.getAttribute('data-remove');
			const cartNow = getCart().filter(ci => ci.productId !== id);
			setCart(cartNow);
			refreshCart();
		}
	});

	right.querySelector('#clear-cart').addEventListener('click', () => { setCart([]); refreshCart(); });

	right.querySelector('#checkout').addEventListener('click', () => {
		const items = getCart();
		if (!items.length) { alert('Panier vide'); return; }
		const productsNow = getProducts();
		let total = 0;
		const lines = items.map(ci => {
			const product = productsNow.find(p => p.id === ci.productId);
			const lineTotal = product.price * ci.quantity;
			total += lineTotal;
			return { productId: product.id, name: product.name, price: product.price, quantity: ci.quantity, total: lineTotal };
		});
		const receipt = { id: uid(), date: new Date().toISOString(), lines, total };
		// Update stock
		const settings = getSettings();
		const updated = productsNow.map(p => {
			const used = items.find(ci => ci.productId === p.id);
			if (!used) return p;
			const nextStock = p.stock - used.quantity;
			return { ...p, stock: nextStock };
		});
		setProducts(updated);
		// Save receipt
		setReceipts([receipt, ...getReceipts()]);
		setCart([]);
		printReceipt(receipt);
		mount();
	});
}

function printReceipt(receipt) {
	const settings = getSettings();
	const area = document.getElementById('print-area');
	const style = `font-size:${settings.receipt.fontSize}px; margin:${settings.receipt.margin}px;`;
	const logo = settings.receipt.logoDataUrl ? `<img src="${settings.receipt.logoDataUrl}" style="max-height:64px; display:block; margin:0 auto 8px;"/>` : '';
	const currency = getSettings().currency;
	const linesHtml = receipt.lines.map(l => `<tr><td>${l.name}</td><td style="text-align:center">${l.quantity}</td><td style="text-align:right">${formatMoney(l.price)}</td><td style="text-align:right">${formatMoney(l.total)}</td></tr>`).join('');
	area.innerHTML = `
		<div style="${style}; font-family: monospace; color: #000;">
			<div style="width:280px; background:white; padding:8px;">
				${logo}
				<div style="text-align:center; margin-bottom:6px;">Reçu #${receipt.id.slice(-6)}<br><span>${new Date(receipt.date).toLocaleString('fr-FR')}</span></div>
				<table style="width:100%">
					<thead><tr><th>Produit</th><th>Qté</th><th>Prix</th><th>Total</th></tr></thead>
					<tbody>${linesHtml}</tbody>
				</table>
				<hr/>
				<div style="text-align:right; font-weight:bold;">Total: ${formatMoney(receipt.total)}</div>
				<div style="text-align:center; margin-top:8px;">Merci pour votre achat</div>
			</div>
		</div>
	`;
	window.print();
}

function renderProducts(root) {
	const products = getProducts();
	const container = document.createElement('div');
	container.innerHTML = `
		<h2 class="section-title">Produits</h2>
		<div class="row" style="align-items:flex-start; gap:16px;">
			<form id="product-form" class="panel col" style="flex:1;">
				<h3>Créer / Éditer</h3>
				<input type="hidden" name="id" />
				<label>Nom</label>
				<input name="name" required />
				<label>Prix</label>
				<input name="price" type="number" min="0" step="0.01" required />
				<label>Stock</label>
				<input name="stock" type="number" min="0" step="1" required />
				<label>Image</label>
				<input name="image" type="file" accept="image/*" />
				<div class="row"><button class="btn primary" type="submit">Enregistrer</button><button class="btn" type="reset" id="reset-form">Nouveau</button></div>
			</form>
			<div class="panel" style="flex:2;">
				<table>
					<thead><tr><th>Image</th><th>Nom</th><th>Prix</th><th>Stock</th><th></th></tr></thead>
					<tbody id="product-body"></tbody>
				</table>
			</div>
		</div>
	`;
	root.appendChild(container);

	const tbody = container.querySelector('#product-body');
	function drawTable() {
		tbody.innerHTML = '';
		getProducts().forEach(p => {
			const tr = document.createElement('tr');
			tr.innerHTML = `
				<td>${p.imageDataUrl ? `<img src="${p.imageDataUrl}" style="height:40px; width:40px; object-fit:cover; border-radius:6px;"/>` : ''}</td>
				<td>${p.name}</td>
				<td>${formatMoney(p.price)}</td>
				<td>${p.stock}</td>
				<td>
					<button class="btn" data-edit="${p.id}">Éditer</button>
					<button class="btn danger" data-del="${p.id}">Supprimer</button>
				</td>
			`;
			tbody.appendChild(tr);
		});
	}
	drawTable();

	const form = container.querySelector('#product-form');
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const data = new FormData(form);
		const id = data.get('id') || uid();
		const name = String(data.get('name')||'').trim();
		const price = Number(data.get('price'));
		const stock = Number(data.get('stock'));
		let imageDataUrl = '';
		const imageFile = data.get('image');
		if (imageFile && imageFile.size) {
			imageDataUrl = await fileToDataUrl(imageFile);
		}
		const list = getProducts();
		const existing = list.find(p => p.id === id);
		if (existing) {
			existing.name = name; existing.price = price; existing.stock = stock; if (imageDataUrl) existing.imageDataUrl = imageDataUrl;
		} else {
			list.push({ id, name, price, stock, imageDataUrl });
		}
		setProducts(list);
		form.reset();
		form.querySelector('input[name=id]').value = '';
		drawTable();
		alert('Produit enregistré');
	});

	container.addEventListener('click', (e) => {
		const edit = e.target.closest('button[data-edit]');
		const del = e.target.closest('button[data-del]');
		if (edit) {
			const id = edit.getAttribute('data-edit');
			const p = getProducts().find(x => x.id === id);
			form.querySelector('input[name=id]').value = p.id;
			form.querySelector('input[name=name]').value = p.name;
			form.querySelector('input[name=price]').value = p.price;
			form.querySelector('input[name=stock]').value = p.stock;
		}
		if (del) {
			const id = del.getAttribute('data-del');
			if (confirm('Supprimer ce produit ?')) {
				setProducts(getProducts().filter(p => p.id !== id));
				drawTable();
			}
		}
	});

	container.querySelector('#reset-form').addEventListener('click', () => {
		form.reset();
		form.querySelector('input[name=id]').value = '';
	});
}

function fileToDataUrl(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
}

function renderHistory(root) {
	const receipts = getReceipts();
	const container = document.createElement('div');
	container.innerHTML = `
		<h2 class="section-title">Historique</h2>
		<div class="panel">
			<table>
				<thead><tr><th>Date</th><th>Référence</th><th>Total</th><th></th></tr></thead>
				<tbody id="hist-body"></tbody>
			</table>
		</div>
		<div class="panel" style="margin-top:12px;">
			<h3>Chiffre d'affaires</h3>
			<div id="ca-report" class="row" style="gap:16px;"></div>
		</div>
	`;
	root.appendChild(container);

	const body = container.querySelector('#hist-body');
	receipts.forEach(r => {
		const tr = document.createElement('tr');
		tr.innerHTML = `<td>${new Date(r.date).toLocaleString('fr-FR')}</td><td>#${r.id.slice(-6)}</td><td>${formatMoney(r.total)}</td><td><button class="btn" data-print="${r.id}">Imprimer</button></td>`;
		body.appendChild(tr);
	});

	container.addEventListener('click', (e) => {
		const btn = e.target.closest('button[data-print]');
		if (!btn) return;
		const id = btn.getAttribute('data-print');
		const r = getReceipts().find(x => x.id === id);
		printReceipt(r);
	});

	const ca = computeRevenue();
	const caNode = container.querySelector('#ca-report');
	caNode.innerHTML = `
		<div class="card">Jour: <strong>${formatMoney(ca.jour)}</strong></div>
		<div class="card">Semaine: <strong>${formatMoney(ca.semaine)}</strong></div>
		<div class="card">Mois: <strong>${formatMoney(ca.mois)}</strong></div>
		<div class="card">Année: <strong>${formatMoney(ca.annee)}</strong></div>
	`;
}

function startOf(date, unit) {
	const d = new Date(date);
	switch (unit) {
		case 'day': d.setHours(0,0,0,0); break;
		case 'week': {
			const day = d.getDay(); // 0 Sun -> we want Monday as start
			const diff = (day === 0 ? -6 : 1 - day);
			d.setDate(d.getDate() + diff);
			d.setHours(0,0,0,0);
			break;
		}
		case 'month': d.setDate(1); d.setHours(0,0,0,0); break;
		case 'year': d.setMonth(0,1); d.setHours(0,0,0,0); break;
	}
	return d;
}

function computeRevenue() {
	const receipts = getReceipts();
	const now = new Date();
	const sDay = +startOf(now, 'day');
	const sWeek = +startOf(now, 'week');
	const sMonth = +startOf(now, 'month');
	const sYear = +startOf(now, 'year');
	let jour = 0, semaine = 0, mois = 0, annee = 0;
	for (const r of receipts) {
		const t = +new Date(r.date);
		if (t >= sDay) jour += r.total;
		if (t >= sWeek) semaine += r.total;
		if (t >= sMonth) mois += r.total;
		if (t >= sYear) annee += r.total;
	}
	return { jour, semaine, mois, annee };
}

function renderStock(root) {
	const products = getProducts();
	const settings = getSettings();
	const container = document.createElement('div');
	container.innerHTML = `
		<h2 class="section-title">Stock</h2>
		<div class="panel">
			<table>
				<thead><tr><th>Produit</th><th>Stock</th><th>Alerte</th></tr></thead>
				<tbody id="stock-body"></tbody>
			</table>
		</div>
	`;
	root.appendChild(container);
	const body = container.querySelector('#stock-body');
	products.forEach(p => {
		const low = settings.lowStockAlertEnabled && p.stock <= settings.lowStockThreshold;
		const tr = document.createElement('tr');
		tr.innerHTML = `<td>${p.name}</td><td>${p.stock}</td><td>${low ? '<span style="color: var(--warning)">Bas</span>' : '-'}</td>`;
		body.appendChild(tr);
	});
}

function renderSettings(root) {
	const s = getSettings();
	const container = document.createElement('div');
	container.innerHTML = `
		<h2 class="section-title">Paramètres</h2>
		<form id="settings-form" class="panel col" style="max-width:600px;">
			<h3>Reçu</h3>
			<label>Taille de police (px)</label>
			<input name="fontSize" type="number" min="8" max="24" value="${s.receipt.fontSize}" />
			<label>Marge (px)</label>
			<input name="margin" type="number" min="0" max="32" value="${s.receipt.margin}" />
			<label>Logo</label>
			<input name="logo" type="file" accept="image/*" />
			<h3>Stock</h3>
			<label><input type="checkbox" name="allowNegativeStock" ${s.allowNegativeStock ? 'checked' : ''}/> Autoriser stock négatif</label>
			<label><input type="checkbox" name="lowStockAlertEnabled" ${s.lowStockAlertEnabled ? 'checked' : ''}/> Alerte stock bas</label>
			<label>Seuil d'alerte</label>
			<input name="lowStockThreshold" type="number" min="0" step="1" value="${s.lowStockThreshold}" />
			<h3>Devise</h3>
			<select name="currency">
				<option value="€" ${s.currency==='€'?'selected':''}>EUR (€)</option>
				<option value="USD" ${s.currency==='USD'?'selected':''}>USD ($)</option>
				<option value="MAD" ${s.currency==='MAD'?'selected':''}>MAD (د.م)</option>
				<option value="GBP" ${s.currency==='GBP'?'selected':''}>GBP (£)</option>
			</select>
			<div class="row" style="margin-top:8px;">
				<button class="btn primary" type="submit">Enregistrer</button>
			</div>
		</form>
	`;
	root.appendChild(container);

	const form = container.querySelector('#settings-form');
	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		const data = new FormData(form);
		const next = { ...getSettings() };
		next.receipt.fontSize = Number(data.get('fontSize'));
		next.receipt.margin = Number(data.get('margin'));
		next.allowNegativeStock = data.get('allowNegativeStock') === 'on';
		next.lowStockAlertEnabled = data.get('lowStockAlertEnabled') === 'on';
		next.lowStockThreshold = Number(data.get('lowStockThreshold'));
		next.currency = String(data.get('currency'));
		const file = data.get('logo');
		if (file && file.size) {
			next.receipt.logoDataUrl = await fileToDataUrl(file);
		}
		setSettings(next);
		alert('Paramètres enregistrés');
	});
}

function renderReports(root) {
	const receipts = getReceipts();
	const products = getProducts();
	const container = document.createElement('div');
	container.innerHTML = `
		<h2 class="section-title">Rapports</h2>
		<div class="panel">
			<div class="row" style="gap:12px; align-items:center;">
				<label>Période</label>
				<select id="period">
					<option value="day">Jour</option>
					<option value="week">Semaine</option>
					<option value="month" selected>Mois</option>
					<option value="quarter">Trimestre</option>
					<option value="year">Année</option>
				</select>
				<button class="btn" id="refresh">Actualiser</button>
			</div>
			<canvas id="chart" height="160" style="width:100%; background:#0b1220; border:1px solid var(--border); border-radius:8px; margin-top:8px;"></canvas>
		</div>
		<div class="row" style="margin-top:12px; gap:12px;">
			<div class="card" style="flex:1;">Valeur du stock: <strong id="stock-value"></strong></div>
		</div>
		<div class="row" style="margin-top:12px; gap:12px;" id="sales-counts">
			<div class="card">Ventes - Jour: <strong id="count-day"></strong></div>
			<div class="card">Semaine: <strong id="count-week"></strong></div>
			<div class="card">Mois: <strong id="count-month"></strong></div>
			<div class="card">Année: <strong id="count-year"></strong></div>
		</div>
	`;
	root.appendChild(container);

	function computeStockValue() {
		return getProducts().reduce((sum, p) => sum + p.price * p.stock, 0);
	}

	function countSalesToday() {
		const sDay = +startOf(new Date(), 'day');
		return getReceipts().filter(r => +new Date(r.date) >= sDay).length;
	}

	function countSalesRange(unit) {
		const now = new Date();
		const start = +startOf(now, unit);
		return getReceipts().filter(r => +new Date(r.date) >= start).length;
	}

	function groupByPeriod(period) {
		const map = new Map();
		for (const r of getReceipts()) {
			const d = new Date(r.date);
			let key;
			switch (period) {
				case 'day': key = d.toISOString().slice(0,10); break;
				case 'week': {
					const s = startOf(d, 'week');
					key = s.toISOString().slice(0,10);
					break;
				}
				case 'month': key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; break;
				case 'quarter': key = `${d.getFullYear()}-T${Math.floor(d.getMonth()/3)+1}`; break;
				case 'year': key = `${d.getFullYear()}`; break;
			}
			map.set(key, (map.get(key)||0) + r.total);
		}
		return Array.from(map.entries()).sort((a,b)=>a[0]>b[0]?1:-1);
	}

	function drawChart(period) {
		const canvas = container.querySelector('#chart');
		const ctx = canvas.getContext('2d');
		const entries = groupByPeriod(period);
		const labels = entries.map(e=>e[0]);
		const values = entries.map(e=>e[1]);
		ctx.clearRect(0,0,canvas.width,canvas.height);
		const W = canvas.width = canvas.clientWidth;
		const H = canvas.height = 200;
		const pad = 24;
		const maxV = Math.max(1, ...values);
		ctx.strokeStyle = '#334155';
		ctx.beginPath();
		ctx.moveTo(pad, H-pad);
		ctx.lineTo(W-pad, H-pad);
		ctx.stroke();
		const n = values.length;
		values.forEach((v,i)=>{
			const x = pad + (i+0.5) * (W - 2*pad) / Math.max(1,n);
			const y = H - pad - (v/maxV)*(H-2*pad);
			const barW = (W - 2*pad) / Math.max(1,n) * 0.6;
			ctx.fillStyle = '#22c55e';
			ctx.fillRect(x-barW/2, y, barW, H - pad - y);
			ctx.fillStyle = '#94a3b8';
			ctx.font = '12px sans-serif';
			ctx.textAlign = 'center';
			ctx.fillText(labels[i], x, H - pad + 14);
		});
	}

	function refresh() {
		const period = container.querySelector('#period').value;
		drawChart(period);
		container.querySelector('#stock-value').textContent = formatMoney(computeStockValue());
		container.querySelector('#count-day').textContent = String(countSalesRange('day'));
		container.querySelector('#count-week').textContent = String(countSalesRange('week'));
		container.querySelector('#count-month').textContent = String(countSalesRange('month'));
		container.querySelector('#count-year').textContent = String(countSalesRange('year'));
	}

	container.querySelector('#refresh').addEventListener('click', refresh);
	refresh();
}

