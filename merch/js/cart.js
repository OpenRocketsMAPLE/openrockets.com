document.addEventListener('DOMContentLoaded', function () {
  renderCartPage();
});

let checkoutOpen = false;
const MERCH_ORDER_EMAIL = 'team@openrockets.com';
const MERCH_PAYPAL_URL = 'https://www.paypal.com/';

function htmlEscape(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (character) {
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character];
  });
}

function canonicalCart() {
  let raw = [];
  try {
    const parsed = JSON.parse(localStorage.getItem('cart') || '[]');
    if (Array.isArray(parsed)) raw = parsed;
  } catch (error) {}
  const sourceProducts = typeof products !== 'undefined' && Array.isArray(products) ? products : [];
  const catalog = new Map(sourceProducts.map(function (product) { return [Number(product.id), product]; }));
  const normalized = [];
  raw.forEach(function (stored) {
    const product = catalog.get(Number(stored.id));
    if (!product) return;
    const quantity = Math.min(99, Math.max(1, Math.trunc(Number(stored.quantity)) || 1));
    normalized.push(Object.assign({}, product, {quantity: quantity}));
  });
  cart = normalized;
  localStorage.setItem('cart', JSON.stringify(normalized));
  return normalized;
}

function cartHash(text, seed) {
  let hash = (seed == null ? 2166136261 : seed) >>> 0;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash >>> 0;
}

function cartIdentity(items) {
  const canonical = items.slice()
    .sort(function (a, b) { return Number(a.id) - Number(b.id); })
    .map(function (item) {
      return [Number(item.id), Number(item.quantity), Math.round(Number(item.price) * 100)].join(':');
    }).join('|');
  const itemCount = items.reduce(function (sum, item) { return sum + Number(item.quantity); }, 0);
  const primary = cartHash(canonical).toString(36).toUpperCase().padStart(7, '0');
  const secondary = cartHash(canonical.split('').reverse().join(''), 2654435769).toString(36).toUpperCase().padStart(7, '0');
  const countToken = itemCount.toString(36).toUpperCase().padStart(2, '0');
  const dateToken = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return {
    cartCode: ['ORC', countToken, primary + secondary].join('-'),
    orderNumber: ['OR', dateToken, primary].join('-')
  };
}

function money(value) {
  return '$' + Number(value).toFixed(2);
}

function checkoutFormHTML(items, total) {
  const identity = cartIdentity(items);
  const productIds = items.map(function (item) {
    return '#' + Number(item.id) + ' × ' + Number(item.quantity);
  }).join(', ');
  return [
    '<section class="merch-checkout-panel" id="merch-checkout-panel" aria-labelledby="merch-checkout-heading">',
      '<div class="merch-checkout-heading-row"><h2 id="merch-checkout-heading">Checkout details</h2><p>Your cart stays intact while you complete this form.</p></div>',
      '<form id="merch-checkout-form" class="merch-checkout-form">',
        '<div class="merch-checkout-grid">',
          '<label class="merch-checkout-field"><span>Order number</span><input name="order_number" value="' + htmlEscape(identity.orderNumber) + '" readonly></label>',
          '<label class="merch-checkout-field"><span>Cart code</span><input name="cart_code" value="' + htmlEscape(identity.cartCode) + '" readonly></label>',
          '<label class="merch-checkout-field merch-checkout-field-wide"><span>Product IDs</span><textarea name="product_ids" rows="2" readonly>' + htmlEscape(productIds) + '</textarea></label>',
          '<label class="merch-checkout-field"><span>First name</span><input name="first_name" autocomplete="given-name" required></label>',
          '<label class="merch-checkout-field"><span>Last name</span><input name="last_name" autocomplete="family-name" required></label>',
          '<label class="merch-checkout-field merch-checkout-field-wide"><span>Address</span><input name="address_line_1" autocomplete="address-line1" required></label>',
          '<label class="merch-checkout-field merch-checkout-field-wide"><span>Address line 2</span><input name="address_line_2" autocomplete="address-line2"></label>',
          '<label class="merch-checkout-field"><span>City</span><input name="city" autocomplete="address-level2" required></label>',
          '<label class="merch-checkout-field"><span>State / Province</span><input name="region" autocomplete="address-level1"></label>',
          '<label class="merch-checkout-field"><span>Postal code</span><input name="postal_code" autocomplete="postal-code" required></label>',
          '<label class="merch-checkout-field"><span>Country</span><input name="country" autocomplete="country-name" required></label>',
          '<label class="merch-checkout-field merch-checkout-field-wide"><span>Email</span><input type="email" name="email" autocomplete="email" required></label>',
        '</div>',
        '<div class="merch-checkout-total"><span>Order total</span><strong>' + money(total) + '</strong></div>',
        '<button type="submit" id="merch-buy-button" class="btn-primary merch-checkout-btn">Buy</button>',
      '</form>',
    '</section>'
  ].join('');
}

function cartItemHTML(item) {
  const id = Number(item.id);
  const quantity = Number(item.quantity);
  return [
    '<div class="merch-cart-item">',
      '<img src="' + htmlEscape(item.image) + '" alt="' + htmlEscape(item.name) + '" class="merch-cart-item-img">',
      '<div class="merch-cart-item-info">',
        '<div class="merch-cart-item-title-row">',
          '<div><h2 class="merch-cart-item-name">' + htmlEscape(item.name) + '</h2><p class="merch-cart-item-price-unit">' + money(item.price) + ' each</p></div>',
          '<button type="button" class="btn-ghost merch-remove-item" data-cart-action="remove" data-product-id="' + id + '">Remove</button>',
        '</div>',
        '<div class="merch-cart-item-row">',
          '<div class="merch-qty-control">',
            '<button type="button" data-cart-action="decrease" data-product-id="' + id + '"' + (quantity <= 1 ? ' disabled' : '') + ' aria-label="Decrease quantity">−</button>',
            '<div class="merch-qty-display">' + quantity + '</div>',
            '<button type="button" data-cart-action="increase" data-product-id="' + id + '" aria-label="Increase quantity">+</button>',
          '</div>',
          '<div class="merch-cart-item-total">' + money(Number(item.price) * quantity) + '</div>',
        '</div>',
      '</div>',
    '</div>'
  ].join('');
}

function wireCartControls(container) {
  container.querySelectorAll('[data-cart-action]').forEach(function (button) {
    button.addEventListener('click', function () {
      const rawId = button.getAttribute('data-product-id');
      cartAction(button.getAttribute('data-cart-action'), rawId == null ? undefined : Number(rawId));
    });
  });
}

function wireCheckoutForm(items, subtotal, shipping, tax, total) {
  const form = document.getElementById('merch-checkout-form');
  if (!form) return;
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const fields = Object.fromEntries(new FormData(form).entries());
    const identity = cartIdentity(items);
    const itemLines = items.map(function (item) {
      return '#' + Number(item.id) + ' | ' + item.name + ' | qty ' + Number(item.quantity) + ' | ' + money(Number(item.price) * Number(item.quantity));
    });
    const body = [
      'OpenRockets Merch Order','',
      'Order number: ' + identity.orderNumber,
      'Cart code: ' + identity.cartCode,'','Products:'
    ].concat(itemLines,[
      '','Subtotal: ' + money(subtotal),
      'Shipping: ' + money(shipping),
      'Tax: ' + money(tax),
      'Total: ' + money(total),'','Customer:',
      String(fields.first_name || '') + ' ' + String(fields.last_name || ''),
      String(fields.address_line_1 || ''),
      String(fields.address_line_2 || ''),
      [fields.city, fields.region, fields.postal_code].filter(Boolean).join(', '),
      String(fields.country || ''),
      String(fields.email || '')
    ]).filter(function (line, index, all) {
      return line !== '' || all[index - 1] !== '';
    }).join('\n');

    try {
      localStorage.setItem('openrockets_last_merch_order', JSON.stringify({
        orderNumber: identity.orderNumber,
        cartCode: identity.cartCode,
        createdAt: new Date().toISOString(),
        customer: fields,
        items: items.map(function (item) {
          return {id:Number(item.id),quantity:Number(item.quantity),unitPrice:Number(item.price)};
        }),
        subtotal: subtotal, shipping: shipping, tax: tax, total: total
      }));
    } catch (error) {}

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(body).catch(function () {});
    }

    const emailLink = document.createElement('a');
    emailLink.href = 'mailto:' + MERCH_ORDER_EMAIL +
      '?subject=' + encodeURIComponent('OpenRockets Merch Order ' + identity.orderNumber) +
      '&body=' + encodeURIComponent(body);
    emailLink.target = '_blank';
    emailLink.rel = 'noopener';
    emailLink.style.display = 'none';
    document.body.appendChild(emailLink);
    emailLink.click();
    emailLink.remove();

    const buyButton = document.getElementById('merch-buy-button');
    if (buyButton) {
      buyButton.disabled = true;
      buyButton.textContent = 'Opening PayPal…';
    }
    window.setTimeout(function () {
      window.location.assign(MERCH_PAYPAL_URL);
    }, 450);
  });
}

function renderCartPage() {
  const cartContainer = document.getElementById('cart-container');
  if (!cartContainer) return;
  const currentCart = canonicalCart();
  const itemCount = currentCart.reduce(function (sum, item) { return sum + Number(item.quantity); }, 0);

  if (!currentCart.length) {
    checkoutOpen = false;
    cartContainer.innerHTML = [
      '<div class="merch-empty-state">',
      '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
      '<h1>Your cart is empty</h1>',
      '<p>Looks like you haven\'t added anything to your cart yet.</p>',
      '<a href="index.html" class="btn-primary" style="margin-top:16px;">Continue Shopping</a>',
      '</div>'
    ].join('');
    return;
  }

  const subtotal = currentCart.reduce(function (sum, item) { return sum + Number(item.price) * Number(item.quantity); }, 0);
  const shipping = subtotal > 50 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;
  const checkoutSection = checkoutOpen
    ? checkoutFormHTML(currentCart, total)
    : '<button type="button" class="btn-primary merch-checkout-btn" data-cart-action="checkout" style="margin-top:16px;">Proceed to Checkout</button>';
  const shippingMessage = shipping > 0
    ? '<div class="merch-free-shipping-note"><strong>Free shipping over $50</strong><span>Add ' + money(50 - subtotal) + ' more to qualify.</span></div>'
    : '';

  cartContainer.innerHTML = [
    '<div class="merch-cart-page">',
      '<div class="merch-cart-page-heading">',
        '<div><h1>Shopping Cart</h1><p>' + itemCount + ' ' + (itemCount === 1 ? 'item' : 'items') + ' in your cart</p></div>',
        '<a href="index.html" class="btn-ghost">Continue Shopping</a>',
      '</div>',
      '<div class="merch-cart-layout">',
        '<div class="merch-cart-card">',
          '<div class="merch-cart-card-header"><h2>Cart Items</h2><button type="button" class="btn-ghost" data-cart-action="clear">Clear All</button></div>',
          '<div class="merch-cart-card-body">' + currentCart.map(cartItemHTML).join('') + '</div>',
        '</div>',
        '<div class="merch-summary-card">',
          '<div class="merch-summary-header">Order Summary</div>',
          '<div class="merch-summary-body">',
            '<div class="merch-summary-row"><span class="label">Subtotal</span><span class="value">' + money(subtotal) + '</span></div>',
            '<div class="merch-summary-row"><span class="label">Shipping</span><span class="value">' + (shipping === 0 ? 'Free' : money(shipping)) + '</span></div>',
            '<div class="merch-summary-row"><span class="label">Tax</span><span class="value">' + money(tax) + '</span></div>',
            '<div class="merch-summary-row total"><span>Total</span><span>' + money(total) + '</span></div>',
            shippingMessage,
            checkoutSection,
            '<div class="merch-checkout-trust"><span>Cart details remain saved during checkout</span><span>Free returns within 30 days</span></div>',
          '</div>',
        '</div>',
      '</div>',
    '</div>'
  ].join('');

  wireCartControls(cartContainer);
  if (checkoutOpen) wireCheckoutForm(currentCart, subtotal, shipping, tax, total);
}

window.cartAction = function (action, id) {
  if (action === 'clear') {
    checkoutOpen = false;
    clearCart();
  } else if (action === 'remove') {
    removeFromCart(id);
  } else if (action === 'decrease') {
    const item = cart.find(function (entry) { return entry.id === id; });
    if (item) updateQuantity(id, item.quantity - 1);
  } else if (action === 'increase') {
    const item = cart.find(function (entry) { return entry.id === id; });
    if (item) updateQuantity(id, item.quantity + 1);
  } else if (action === 'checkout') {
    checkoutOpen = true;
    renderCartPage();
    requestAnimationFrame(function () {
      const panel = document.getElementById('merch-checkout-panel');
      if (panel) panel.scrollIntoView({behavior:'smooth',block:'start'});
    });
    return;
  }
  renderCartPage();
};
