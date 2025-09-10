// inventory.js - Inventory Management Functionality

let inventoryProducts = [];
let categories = ['Beverages', 'Snacks', 'Dairy', 'Bakery'];

function initInventory() {
  loadInventory();
  setupInventoryEventListeners();
}

function loadInventory() {
  const tableBody = document.getElementById('inventoryTableBody');
  tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Loading inventory...</td></tr>';
  
  // Fetch products from Supabase
  supabase.from('products').select().then(({ data, error }) => {
    if (error) {
      tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center; color: red;">Error loading inventory</td></tr>';
      console.error('Error loading inventory:', error);
      return;
    }
    
    inventoryProducts = data;
    displayInventory(data);
    
    // Load categories for filter
    updateCategoryFilter(data);
  });
}

function displayInventory(products) {
  const tableBody = document.getElementById('inventoryTableBody');
  
  if (!products || products.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No products found</td></tr>';
    return;
  }
  
  tableBody.innerHTML = '';
  
  products.forEach(product => {
    const row = document.createElement('tr');
    
    // Determine stock status
    let stockStatus = 'In Stock';
    let statusClass = 'status-in-stock';
    
    if (product.stock <= 0) {
      stockStatus = 'Out of Stock';
      statusClass = 'status-out-of-stock';
    } else if (product.stock <= (window.lowStockThreshold || 5)) {
      stockStatus = 'Low Stock';
      statusClass = 'status-low-stock';
    }
    
    row.innerHTML = `
      <td>
        ${product.image ? `<img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px;">` : 'No Image'}
      </td>
      <td>${product.name}</td>
      <td>${product.category || 'Uncategorized'}</td>
      <td>${formatCurrency(product.price)}</td>
      <td>${product.stock}</td>
      <td class="${statusClass}">${stockStatus}</td>
      <td>
        <button class="action-btn edit-btn" data-id="${product.id}" title="Edit Product">
          <i class="fas fa-edit"></i>
        </button>
        <button class="action-btn delete-btn" data-id="${product.id}" title="Delete Product">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    `;
    
    tableBody.appendChild(row);
  });
  
  // Add event listeners to edit and delete buttons
  document.querySelectorAll('.edit-btn').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = parseInt(e.target.closest('.edit-btn').getAttribute('data-id'));
      editProduct(id);
    });
  });
  
  document.querySelectorAll('.delete-btn').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = parseInt(e.target.closest('.delete-btn').getAttribute('data-id'));
      deleteProduct(id);
    });
  });
}

function setupInventoryEventListeners() {
  // Add Product button
  document.getElementById('addProductBtn').addEventListener('click', () => {
    openProductModal();
  });
  
  // Category filter
  document.getElementById('categoryFilter').addEventListener('change', (e) => {
    const category = e.target.value;
    filterInventory(category, document.getElementById('inventorySearch').value);
  });
  
  // Search input
  document.getElementById('inventorySearch').addEventListener('input', (e) => {
    const searchTerm = e.target.value;
    const category = document.getElementById('categoryFilter').value;
    filterInventory(category, searchTerm);
  });
  
  // Product form submission
  document.getElementById('productForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveProduct();
  });
}

function updateCategoryFilter(products) {
  const categoryFilter = document.getElementById('categoryFilter');
  const existingCategories = new Set();
  
  // Add categories from products
  products.forEach(product => {
    if (product.category) {
      existingCategories.add(product.category);
    }
  });
  
  // Clear existing options except "All Categories"
  const allCategoriesOption = categoryFilter.querySelector('option[value=""]');
  categoryFilter.innerHTML = '';
  categoryFilter.appendChild(allCategoriesOption);
  
  // Add categories from data
  Array.from(existingCategories).sort().forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });
  
  // Add predefined categories that aren't in data yet
  categories.forEach(category => {
    if (!existingCategories.has(category)) {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = category;
      categoryFilter.appendChild(option);
    }
  });
}

function filterInventory(category, searchTerm) {
  let filteredProducts = [...inventoryProducts];
  
  if (category) {
    filteredProducts = filteredProducts.filter(product => product.category === category);
  }
  
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filteredProducts = filteredProducts.filter(product => 
      product.name.toLowerCase().includes(term) ||
      (product.barcode && product.barcode.includes(term)) ||
      (product.category && product.category.toLowerCase().includes(term))
    );
  }
  
  displayInventory(filteredProducts);
}

function openProductModal(productId = null) {
  const modal = document.getElementById('productModal');
  const form = document.getElementById('productForm');
  const title = document.getElementById('productModalTitle');
  
  // Reset form
  form.reset();
  document.getElementById('productId').value = '';
  
  if (productId) {
    // Edit existing product
    title.textContent = 'Edit Product';
    document.getElementById('productId').value = productId;
    
    const product = inventoryProducts.find(p => p.id === productId);
    if (product) {
      document.getElementById('productName').value = product.name;
      document.getElementById('productCategory').value = product.category || '';
      document.getElementById('productPrice').value = product.price;
      document.getElementById('productStock').value = product.stock;
      document.getElementById('productBarcode').value = product.barcode || '';
      document.getElementById('productImage').value = product.image || '';
    }
  } else {
    // Add new product
    title.textContent = 'Add New Product';
  }
  
  // Show modal
  modal.style.display = 'flex';
  document.getElementById('overlay').style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function editProduct(productId) {
  openProductModal(productId);
}

function saveProduct() {
  const productId = document.getElementById('productId').value;
  const name = document.getElementById('productName').value.trim();
  const category = document.getElementById('productCategory').value;
  const price = parseFloat(document.getElementById('productPrice').value);
  const stock = parseInt(document.getElementById('productStock').value);
  const barcode = document.getElementById('productBarcode').value.trim();
  const image = document.getElementById('productImage').value.trim();
  
  // Validation
  if (!name) {
    showToast('Product name is required', 'error');
    return;
  }
  
  if (!category) {
    showToast('Category is required', 'error');
    return;
  }
  
  if (isNaN(price) || price < 0) {
    showToast('Please enter a valid price', 'error');
    return;
  }
  
  if (isNaN(stock) || stock < 0) {
    showToast('Please enter a valid stock quantity', 'error');
    return;
  }
  
  const productData = {
    name,
    category,
    price,
    stock,
    barcode: barcode || null,
    image: image || null
  };
  
  let promise;
  
  if (productId) {
    // Update existing product
    productData.id = parseInt(productId);
    promise = supabase.from('products').update(productData);
  } else {
    // Insert new product
    promise = supabase.from('products').insert(productData);
  }
  
  promise.then(({ data, error }) => {
    if (error) {
      showToast('Error saving product', 'error');
      console.error('Error saving product:', error);
      return;
    }
    
    // Close modal
    document.getElementById('productModal').style.display = 'none';
    document.getElementById('overlay').style.display = 'none';
    document.body.style.overflow = 'auto';
    
    // Show success message
    const message = productId ? 'Product updated successfully' : 'Product added successfully';
    showToast(message, 'success');
    
    // Refresh inventory
    loadInventory();
  });
}

function deleteProduct(productId) {
  if (!confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
    return;
  }
  
  supabase.from('products').delete().eq('id', productId).then(({ data, error }) => {
    if (error) {
      showToast('Error deleting product', 'error');
      console.error('Error deleting product:', error);
      return;
    }
    
    showToast('Product deleted successfully', 'success');
    
    // Refresh inventory
    loadInventory();
  });
}

// Make functions available globally
window.initInventory = initInventory;
window.openProductModal = openProductModal;