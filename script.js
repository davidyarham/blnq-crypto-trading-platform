// Initialize Lucide icons
lucide.createIcons();

// Market data
const markets = [{
		symbol: 'BTC',
		name: 'Bitcoin',
		price: 67432.50,
		change: 2.34
	},
	{
		symbol: 'ETH',
		name: 'Ethereum',
		price: 3521.80,
		change: 1.87
	},
	{
		symbol: 'SOL',
		name: 'Solana',
		price: 142.65,
		change: -0.92
	},
	{
		symbol: 'XRP',
		name: 'Ripple',
		price: 0.5234,
		change: 3.21
	},
	{
		symbol: 'ADA',
		name: 'Cardano',
		price: 0.4521,
		change: -1.45
	},
	{
		symbol: 'AVAX',
		name: 'Avalanche',
		price: 35.82,
		change: 4.12
	},
	{
		symbol: 'DOT',
		name: 'Polkadot',
		price: 7.23,
		change: 0.56
	},
	{
		symbol: 'LINK',
		name: 'Chainlink',
		price: 14.87,
		change: -2.31
	},
	{
		symbol: 'MATIC',
		name: 'Polygon',
		price: 0.7845,
		change: 1.23
	},
	{
		symbol: 'UNI',
		name: 'Uniswap',
		price: 9.42,
		change: -0.78
	},
	{
		symbol: 'ATOM',
		name: 'Cosmos',
		price: 8.91,
		change: 2.67
	},
	{
		symbol: 'LTC',
		name: 'Litecoin',
		price: 84.32,
		change: 0.34
	},
	{
		symbol: 'BCH',
		name: 'Bitcoin Cash',
		price: 456.20,
		change: -1.12
	},
	{
		symbol: 'APT',
		name: 'Aptos',
		price: 9.87,
		change: 5.43
	},
	{
		symbol: 'ARB',
		name: 'Arbitrum',
		price: 1.23,
		change: -0.45
	}
];

function formatPrice(price) {
	if (price >= 1000) return price.toLocaleString('en-US', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	});
	if (price >= 1) return price.toFixed(2);
	return price.toFixed(4);
}

// Current selected symbol
let currentSymbol = 'BTC';
let currentInterval = '60';

// Render ticker list
function renderTicker() {
	const tickerList = document.getElementById('tickerList');
	if (!tickerList) return;

	tickerList.innerHTML = markets.map(coin => `
		<div class="ticker__item ${coin.symbol === currentSymbol ? 'ticker__item--active' : ''}" data-symbol="${coin.symbol}">
			<div class="ticker__coin">
				<div class="ticker__icon">${coin.symbol.slice(0, 2)}</div>
				<div>
					<div class="ticker__name">${coin.name}</div>
					<div class="ticker__symbol">${coin.symbol}/USDT</div>
				</div>
			</div>
			<div class="ticker__price" id="price-${coin.symbol}">$${formatPrice(coin.price)}</div>
			<div class="ticker__change ${coin.change >= 0 ? 'ticker__change--up' : 'ticker__change--down'}" id="change-${coin.symbol}">
				${coin.change >= 0 ? '+' : ''}${coin.change.toFixed(2)}%
			</div>
		</div>
	`).join('');

	// Add click handlers to ticker items
	document.querySelectorAll('.ticker__item').forEach(item => {
		item.addEventListener('click', () => {
			const symbol = item.getAttribute('data-symbol');
			selectCoin(symbol);
		});
	});
}

// Select a coin and update the chart
function selectCoin(symbol) {
	currentSymbol = symbol;
	const coin = markets.find(m => m.symbol === symbol);

	// Update header display
	const symbolEl = document.querySelector('.trading-view__symbol');
	const priceEl = document.getElementById('btcPrice');
	const changeEl = document.querySelector('.trading-view__change');
	const orderBtn = document.querySelector('.order-btn');

	if (symbolEl) symbolEl.textContent = `${symbol}/USDT`;
	if (priceEl && coin) priceEl.textContent = `$${formatPrice(coin.price)}`;
	if (changeEl && coin) {
		changeEl.textContent = `${coin.change >= 0 ? '+' : ''}${coin.change.toFixed(2)}%`;
		changeEl.className = `trading-view__change trading-view__change--${coin.change >= 0 ? 'up' : 'down'}`;
	}
	if (orderBtn) {
		const isBuy = orderBtn.classList.contains('order-btn--buy');
		orderBtn.textContent = isBuy ? `Buy ${symbol}` : `Sell ${symbol}`;
	}

	// Update active state in ticker list
	document.querySelectorAll('.ticker__item').forEach(item => {
		item.classList.toggle('ticker__item--active', item.getAttribute('data-symbol') === symbol);
	});

	// Reinitialize TradingView with new symbol
	initTradingView(currentInterval, symbol);

	showToast(`Switched to ${coin ? coin.name : symbol}`);
}

// Live price updates
function updatePrices() {
	markets.forEach(coin => {
		const movement = (Math.random() - 0.5) * 0.002;
		const oldPrice = coin.price;
		coin.price = coin.price * (1 + movement);
		coin.change += (Math.random() - 0.5) * 0.1;

		const priceEl = document.getElementById(`price-${coin.symbol}`);
		const changeEl = document.getElementById(`change-${coin.symbol}`);

		if (priceEl) {
			priceEl.textContent = `$${formatPrice(coin.price)}`;
			const flashClass = coin.price > oldPrice ? 'ticker__price--flash-up' : 'ticker__price--flash-down';
			priceEl.classList.add(flashClass);
			setTimeout(() => priceEl.classList.remove(flashClass), 150);
		}

		if (changeEl) {
			changeEl.textContent = `${coin.change >= 0 ? '+' : ''}${coin.change.toFixed(2)}%`;
			changeEl.className = `ticker__change ${coin.change >= 0 ? 'ticker__change--up' : 'ticker__change--down'}`;
		}
	});

	const btcData = markets.find(m => m.symbol === 'BTC');
	const btcPriceEl = document.getElementById('btcPrice');
	if (btcPriceEl && btcData) {
		btcPriceEl.textContent = `$${formatPrice(btcData.price)}`;
	}
}

// TradingView Chart Configuration
let tvWidget = null;
const timeframeMap = {
	'1m': '1',
	'5m': '5',
	'15m': '15',
	'1H': '60',
	'4H': '240',
	'1D': 'D'
};

function initTradingView(interval = '60', symbol = 'BTC') {
	if (typeof TradingView === 'undefined') {
		setTimeout(() => initTradingView(interval, symbol), 100);
		return;
	}

	currentInterval = interval;

	// Clear existing widget
	const container = document.getElementById('tradingview_chart');
	if (container) {
		container.innerHTML = '';
	}

	tvWidget = new TradingView.widget({
		autosize: true,
		symbol: `BINANCE:${symbol}USDT`,
		interval: interval,
		timezone: "Etc/UTC",
		theme: "dark",
		style: "1",
		locale: "en",
		toolbar_bg: "#18181b",
		enable_publishing: false,
		hide_top_toolbar: true,
		hide_legend: false,
		save_image: false,
		container_id: "tradingview_chart",
		hide_volume: false,
		backgroundColor: "#18181b",
		gridColor: "#27272a",
		allow_symbol_change: true,
		details: false,
		hotlist: false,
		calendar: false,
		studies: ["Volume@tv-basicstudies"]
	});
}

function changeTimeframe(timeframeText) {
	const interval = timeframeMap[timeframeText];
	if (interval) {
		initTradingView(interval, currentSymbol);
	}
}

// Mobile menu functionality
function initMobileMenu() {
	const menuToggle = document.getElementById('menuToggle');
	const tickerToggle = document.getElementById('tickerToggle');
	const sidebar = document.getElementById('sidebar');
	const ticker = document.getElementById('ticker');
	const overlay = document.getElementById('sidebarOverlay');

	if (menuToggle && sidebar) {
		menuToggle.addEventListener('click', () => {
			sidebar.classList.toggle('open');
			overlay.classList.toggle('open');
			ticker.classList.remove('open');
		});
	}

	if (tickerToggle && ticker) {
		tickerToggle.addEventListener('click', () => {
			ticker.classList.toggle('open');
			overlay.classList.toggle('open');
			sidebar.classList.remove('open');
		});
	}

	if (overlay) {
		overlay.addEventListener('click', () => {
			sidebar.classList.remove('open');
			ticker.classList.remove('open');
			overlay.classList.remove('open');
		});
	}
}

// Modal functionality
function openModal(modalId) {
	const modal = document.getElementById(modalId);
	if (modal) {
		modal.classList.add('open');
		document.body.style.overflow = 'hidden';
	}
}

function closeModal(modalId) {
	const modal = document.getElementById(modalId);
	if (modal) {
		modal.classList.remove('open');
		document.body.style.overflow = '';
	}
}

function showToast(message) {
	const toast = document.getElementById('toast');
	const toastMessage = document.getElementById('toastMessage');
	if (toast && toastMessage) {
		toastMessage.textContent = message;
		toast.classList.add('show');
		setTimeout(() => toast.classList.remove('show'), 3000);
	}
}

function initModals() {
	// Close modal buttons
	document.querySelectorAll('[data-close]').forEach(btn => {
		btn.addEventListener('click', () => {
			const modalId = btn.getAttribute('data-close');
			closeModal(modalId);
		});
	});

	// Close modal on backdrop click
	document.querySelectorAll('.modal').forEach(modal => {
		modal.addEventListener('click', (e) => {
			if (e.target === modal) {
				modal.classList.remove('open');
				document.body.style.overflow = '';
			}
		});
	});

	// Deposit button
	const depositBtn = document.querySelector('.header__btn--primary');
	if (depositBtn) {
		depositBtn.addEventListener('click', () => {
			openModal('depositModal');
			lucide.createIcons();
		});
	}

	// Copy address button
	const copyBtn = document.getElementById('copyAddress');
	if (copyBtn) {
		copyBtn.addEventListener('click', () => {
			showToast('Address copied to clipboard!');
		});
	}

	// Order tabs
	const orderTabs = document.querySelectorAll('.order-tab');
	orderTabs.forEach(tab => {
		tab.addEventListener('click', () => {
			orderTabs.forEach(t => t.classList.remove('order-tab--active'));
			tab.classList.add('order-tab--active');

			const orderBtn = document.querySelector('.order-btn');
			if (tab.classList.contains('order-tab--buy')) {
				orderBtn.className = 'order-btn order-btn--buy';
				orderBtn.textContent = 'Buy BTC';
			} else {
				orderBtn.className = 'order-btn order-btn--sell';
				orderBtn.textContent = 'Sell BTC';
			}
		});
	});

	// Buy/Sell button
	const orderBtn = document.querySelector('.order-btn');
	if (orderBtn) {
		orderBtn.addEventListener('click', () => {
			const isBuy = orderBtn.classList.contains('order-btn--buy');
			const orderType = document.getElementById('orderType');
			const orderModalTitle = document.getElementById('orderModalTitle');
			const confirmBtn = document.getElementById('confirmOrder');

			if (orderType) {
				orderType.textContent = isBuy ? 'Buy' : 'Sell';
				orderType.className = `order-summary__value order-summary__value--${isBuy ? 'buy' : 'sell'}`;
			}
			if (orderModalTitle) {
				orderModalTitle.textContent = isBuy ? 'Confirm Buy Order' : 'Confirm Sell Order';
			}
			if (confirmBtn) {
				confirmBtn.className = `modal__btn modal__btn--confirm${isBuy ? '' : ' modal__btn--sell'}`;
				confirmBtn.style.background = isBuy ? 'var(--green)' : 'var(--red)';
			}

			openModal('orderModal');
			lucide.createIcons();
		});
	}

	// Confirm order button
	const confirmOrderBtn = document.getElementById('confirmOrder');
	if (confirmOrderBtn) {
		confirmOrderBtn.addEventListener('click', () => {
			closeModal('orderModal');
			setTimeout(() => {
				openModal('successModal');
				lucide.createIcons();
			}, 300);
		});
	}

	// Order slider percentages
	const sliderBtns = document.querySelectorAll('.order-slider span');
	sliderBtns.forEach(btn => {
		btn.addEventListener('click', () => {
			sliderBtns.forEach(b => b.style.background = '');
			btn.style.background = 'var(--accent)';
			btn.style.color = 'var(--bg-primary)';
			showToast(`Set to ${btn.textContent} of available balance`);
		});
	});

	// Notification bell
	const bellBtn = document.querySelector('.header__btn:not(.header__btn--primary):not(.mobile-toggle)');
	if (bellBtn) {
		bellBtn.addEventListener('click', () => {
			showToast('No new notifications');
		});
	}

	// Timeframe buttons
	const timeframeBtns = document.querySelectorAll('.timeframe');
	timeframeBtns.forEach(btn => {
		btn.addEventListener('click', () => {
			timeframeBtns.forEach(b => b.classList.remove('timeframe--active'));
			btn.classList.add('timeframe--active');
			const timeframeText = btn.textContent.trim();
			changeTimeframe(timeframeText);
			showToast(`Switched to ${timeframeText} timeframe`);
		});
	});
}

// Initialize everything when DOM is ready
function init() {
	renderTicker();
	initTradingView('60', currentSymbol);
	initMobileMenu();
	initModals();
	setInterval(updatePrices, 500);
}

// Wait for DOM to load
if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', init);
} else {
	init();
}