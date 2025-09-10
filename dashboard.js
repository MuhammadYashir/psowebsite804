// dashboard.js - Cashier Dashboard Functionality

let cart = [];
let products = [];

function initDashboard() {
  loadProducts();
  setupEventListeners();
  updateCartDisplay();
}

function loadProducts() {
  const productsContainer = document.getElementById('productsContainer');
  productsContainer.innerHTML = '<p>Loading products...</p>';
  
  // Fetch products from Supabase
  supabase.from('products').select().then(({ data, error }) => {
    if (error) {
      productsContainer.innerHTML = '<p class="error">Error loading products</p>';
      console.error('Error loading products:', error);
      return;
    }
    
    products = data;
    displayProducts(products);
    
    // Load settings for tax calculation
    loadSettings();
  });
}

function displayProducts(productList) {
  const productsContainer = document.getElementById('productsContainer');
  
  if (!productList || productList.length === 0) {
    productsContainer.innerHTML = '<p>No products found</p>';
    return;
  }
  
  productsContainer.innerHTML = '';
  
  productList.forEach(product => {
    const productCard = document.createElement('div');
    productCard.className = 'product-card';
    if (product.stock <= 0) {
      productCard.innerHTML = `
        <div class="out-of-stock">OUT OF STOCK</div>
        ${product.image ? `<img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/150?text=No+Image'">` : '<div class="no-image">No Image</div>'}
        <h4>${product.name}</h4>
        <div class="price">${formatCurrency(product.price)}</div>
        <div class="stock">Stock: ${product.stock}</div>
      `;
    } else {
      productCard.innerHTML = `
        ${product.image ? `<img src="${product.image}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/150?text=No+Image'">` : '<div class="no-image">No Image</div>'}
        <h4>${product.name}</h4>
        <div class="price">${formatCurrency(product.price)}</div>
        <div class="stock">Stock: ${product.stock}</div>
      `;
    }
    
    productCard.addEventListener('click', () => {
      if (product.stock > 0) {
        addToCart(product);
      } else {
        showToast('This item is out of stock', 'error');
      }
    });
    
    productsContainer.appendChild(productCard);
  });
}

function setupEventListeners() {
  // Product search
  document.getElementById('productSearch').addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredProducts = products.filter(product => 
      product.name.toLowerCase().includes(searchTerm) ||
      product.category.toLowerCase().includes(searchTerm) ||
      product.barcode?.includes(searchTerm)
    );
    displayProducts(filteredProducts);
  });
  
  // Scan button (simulated)
  document.getElementById('scanBtn').addEventListener('click', () => {
    const barcode = prompt('Enter barcode to scan:');
    if (barcode) {
      const product = products.find(p => p.barcode === barcode);
      if (product) {
        if (product.stock > 0) {
          addToCart(product);
        } else {
          showToast('This item is out of stock', 'error');
        }
      } else {
        showToast('Product not found', 'error');
      }
    }
  });
  
  // Clear cart
  document.getElementById('clearCartBtn').addEventListener('click', () => {
    if (cart.length > 0 && confirm('Are you sure you want to clear the cart?')) {
      cart = [];
      updateCartDisplay();
    }
  });
  
  // Checkout
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.length === 0) {
      showToast('Cart is empty', 'error');
      return;
    }
    
    processCheckout();
  });
}

function addToCart(product) {
  // Check if product is already in cart
  const existingItem = cart.find(item => item.id === product.id);
  
  if (existingItem) {
    // Check if we have enough stock
    if (existingItem.quantity >= product.stock) {
      showToast('Cannot add more - limited stock available', 'error');
      return;
    }
    existingItem.quantity += 1;
  } else {
    // Add new item to cart
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: 1,
      image: product.image
    });
  }
  
  updateCartDisplay();
  showToast(`${product.name} added to cart`, 'success');
}

function updateCartDisplay() {
  const cartItemsElement = document.getElementById('cartItems');
  const cartItemCount = document.getElementById('cartItemCount');
  const subtotalElement = document.getElementById('subtotal');
  const taxElement = document.getElementById('tax');
  const totalElement = document.getElementById('total');
  
  // Update cart item count
  cartItemCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
  
  if (cart.length === 0) {
    cartItemsElement.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    subtotalElement.textContent = formatCurrency(0);
    taxElement.textContent = formatCurrency(0);
    totalElement.textContent = formatCurrency(0);
    return;
  }
  
  // Display cart items
  cartItemsElement.innerHTML = '';
  
  cart.forEach(item => {
    const cartItemElement = document.createElement('div');
    cartItemElement.className = 'cart-item';
    cartItemElement.innerHTML = `
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatCurrency(item.price)}</div>
      </div>
      <div class="cart-item-quantity">
        <button class="quantity-btn decrease" data-id="${item.id}">-</button>
        <span>${item.quantity}</span>
        <button class="quantity-btn increase" data-id="${item.id}">+</button>
      </div>
      <button class="remove-item" data-id="${item.id}"><i class="fas fa-trash"></i></button>
    `;
    
    cartItemsElement.appendChild(cartItemElement);
  });
  
  // Add event listeners for quantity buttons and remove buttons
  document.querySelectorAll('.decrease').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = parseInt(e.target.getAttribute('data-id'));
      const item = cart.find(item => item.id === id);
      if (item.quantity > 1) {
        item.quantity -= 1;
      } else {
        cart = cart.filter(item => item.id !== id);
      }
      updateCartDisplay();
    });
  });
  
  document.querySelectorAll('.increase').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = parseInt(e.target.getAttribute('data-id'));
      const item = cart.find(item => item.id === id);
      const product = products.find(p => p.id === id);
      
      if (item.quantity < product.stock) {
        item.quantity += 1;
        updateCartDisplay();
      } else {
        showToast('Cannot add more - limited stock available', 'error');
      }
    });
  });
  
  document.querySelectorAll('.remove-item').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = parseInt(e.target.closest('.remove-item').getAttribute('data-id'));
      cart = cart.filter(item => item.id !== id);
      updateCartDisplay();
    });
  });
  
  // Calculate totals
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const taxRate = window.taxRate || 8; // Default 8% if not loaded yet
  const tax = subtotal * (taxRate / 100);
  const total = subtotal + tax;
  
  subtotalElement.textContent = formatCurrency(subtotal);
  taxElement.textContent = formatCurrency(tax);
  totalElement.textContent = formatCurrency(total);
}

function loadSettings() {
  supabase.from('settings').select().then(({ data, error }) => {
    if (error) {
      console.error('Error loading settings:', error);
      window.taxRate = 8; // Default
      return;
    }
    
    window.taxRate = data[0]?.taxRate || 8;
    window.lowStockThreshold = data[0]?.lowStockThreshold || 5;
    
    // Update cart display with correct tax rate
    updateCartDisplay();
  });
}

function processCheckout() {
  // Get cart totals
  const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const tax = subtotal * (window.taxRate / 100);
  const total = subtotal + tax;
  
  // Create sale record
  const saleData = {
    date: new Date().toISOString(),
    total: total,
    items: cart.map(item => ({
      product_id: item.id,
      quantity: item.quantity,
      price: item.price
    }))
  };
  
  // Save sale to database
  supabase.from('sales').insert(saleData).then(({ data, error }) => {
    if (error) {
      showToast('Error processing sale', 'error');
      console.error('Error saving sale:', error);
      return;
    }
    
    // Update product stock levels
    updateProductStock(cart);
    
    // Generate receipt
    generateReceipt(saleData, data.id);
    
    // Clear cart
    cart = [];
    updateCartDisplay();
    
    showToast('Sale processed successfully!', 'success');
  });
}

function updateProductStock(cartItems) {
  cartItems.forEach(async (cartItem) => {
    const product = products.find(p => p.id === cartItem.id);
    if (product) {
      const newStock = product.stock - cartItem.quantity;
      
      // Update in local products array
      product.stock = newStock;
      
      // Update in database
      await supabase.from('products').update({
        id: product.id,
        stock: newStock
      });
    }
  });
  
  // Refresh product display
  displayProducts(products);
}

function generateReceipt(saleData, saleId) {
  const receiptContent = document.getElementById('receiptContent');
  const businessName = window.businessName || 'My Smart Shop';
  const taxRate = window.taxRate || 8;
  
  let receiptText = `${businessName}\n`;
  receiptText += `================================\n`;
  receiptText += `Receipt #${saleId || 'NEW'}\n`;
  receiptText += `Date: ${new Date(saleData.date).toLocaleString()}\n`;
  receiptText += `Cashier: Alex Rivera\n`;
  receiptText += `================================\n`;
  
  let subtotal = 0;
  
  saleData.items.forEach(item => {
    const productName = products.find(p => p.id === item.product_id)?.name || 'Unknown Item';
    const lineTotal = item.price * item.quantity;
    subtotal += lineTotal;
    
    receiptText += `${productName}\n`;
    receiptText += `  ${formatCurrency(item.price)} x ${item.quantity} = ${formatCurrency(lineTotal)}\n`;
  });
  
  const tax = subtotal * (taxRate / 100);
  const total = subtotal + tax;
  
  receiptText += `================================\n`;
  receiptText += `Subtotal: ${formatCurrency(subtotal)}\n`;
  receiptText += `Tax (${taxRate}%): ${formatCurrency(tax)}\n`;
  receiptText += `TOTAL: ${formatCurrency(total)}\n`;
  receiptText += `================================\n`;
  receiptText += `Thank you for your purchase!\n`;
  receiptText += `Please visit us again soon.\n`;
  
  receiptContent.textContent = receiptText;
  
  // Show receipt modal
  document.getElementById('receiptModal').style.display = 'flex';
  document.getElementById('overlay').style.display = 'block';
  document.body.style.overflow = 'hidden';
  
  // Setup print button
  document.getElementById('printReceiptBtn').onclick = () => {
    window.print();
  };
  
  // Setup close button
  document.getElementById('closeReceiptBtn').onclick = () => {
    document.getElementById('receiptModal').style.display = 'none';
    document.getElementById('overlay').style.display = 'none';
    document.body.style.overflow = 'auto';
  };
}

// Make functions available globally for testing
window.initDashboard = initDashboard;
window.addToCart = addToCart;
window.updateCartDisplay = updateCartDisplay;