// reports.js - Reports & Analytics Functionality

let salesChart = null;
let currentPeriod = 'today';

function initReports() {
  setupReportsEventListeners();
  loadReportsData();
}

function setupReportsEventListeners() {
  // Period selector
  document.getElementById('reportPeriod').addEventListener('change', (e) => {
    currentPeriod = e.target.value;
    if (currentPeriod === 'custom') {
      document.getElementById('customDateRange').style.display = 'flex';
    } else {
      document.getElementById('customDateRange').style.display = 'none';
      loadReportsData();
    }
  });
  
  // Apply custom date range
  document.getElementById('applyDateRange').addEventListener('click', () => {
    loadReportsData();
  });
  
  // Export button
  document.getElementById('exportBtn').addEventListener('click', () => {
    exportReportsToCSV();
  });
}

function loadReportsData() {
  // Show loading state
  document.getElementById('totalSales').textContent = 'Loading...';
  document.getElementById('totalTransactions').textContent = '...';
  document.getElementById('topProduct').textContent = 'Loading...';
  document.getElementById('lowStockCount').textContent = '...';
  document.getElementById('lowStockItems').innerHTML = '<p>Loading...</p>';
  
  // Fetch sales data
  supabase.from('sales').select().then(({ data: salesData, error: salesError }) => {
    if (salesError) {
      showToast('Error loading sales data', 'error');
      console.error('Error loading sales data:', salesError);
      return;
    }
    
    // Fetch products data
    supabase.from('products').select().then(({ data: productsData, error: productsError }) => {
      if (productsError) {
        showToast('Error loading products data', 'error');
        console.error('Error loading products data:', productsError);
        return;
      }
      
      // Filter sales by period
      const filteredSales = filterSalesByPeriod(salesData);
      
      // Calculate metrics
      const metrics = calculateMetrics(filteredSales, productsData);
      
      // Update UI
      updateReportsUI(metrics, productsData);
      
      // Generate chart
      generateSalesChart(filteredSales);
    });
  });
}

function filterSalesByPeriod(salesData) {
  const now = new Date();
  
  if (currentPeriod === 'today') {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return salesData.filter(sale => new Date(sale.date) >= today);
  } else if (currentPeriod === 'week') {
    const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    return salesData.filter(sale => new Date(sale.date) >= weekStart);
  } else if (currentPeriod === 'month') {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    return salesData.filter(sale => new Date(sale.date) >= monthStart);
  } else if (currentPeriod === 'custom') {
    const startDate = new Date(document.getElementById('startDate').value);
    const endDate = new Date(document.getElementById('endDate').value);
    endDate.setHours(23, 59, 59, 999); // End of day
    return salesData.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate >= startDate && saleDate <= endDate;
    });
  }
  
  return salesData; // Return all if no filter
}

function calculateMetrics(salesData, productsData) {
  // Total sales
  const totalSales = salesData.reduce((sum, sale) => sum + sale.total, 0);
  
  // Total transactions
  const totalTransactions = salesData.length;
  
  // Top product
  const productSales = {};
  
  salesData.forEach(sale => {
    sale.items.forEach(item => {
      if (!productSales[item.product_id]) {
        productSales[item.product_id] = {
          quantity: 0,
          total: 0,
          name: productsData.find(p => p.id === item.product_id)?.name || 'Unknown Product'
        };
      }
      productSales[item.product_id].quantity += item.quantity;
      productSales[item.product_id].total += item.quantity * item.price;
    });
  });
  
  // Find top product by quantity sold
  let topProduct = '-';
  if (Object.keys(productSales).length > 0) {
    const sortedProducts = Object.entries(productSales).sort(([,a], [,b]) => b.quantity - a.quantity);
    topProduct = sortedProducts[0][1].name;
  }
  
  // Low stock items
  const lowStockThreshold = window.lowStockThreshold || 5;
  const lowStockItems = productsData.filter(product => product.stock <= lowStockThreshold && product.stock > 0);
  const outOfStockItems = productsData.filter(product => product.stock <= 0);
  
  return {
    totalSales,
    totalTransactions,
    topProduct,
    lowStockCount: lowStockItems.length + outOfStockItems.length,
    lowStockItems,
    outOfStockItems,
    productSales,
    salesData
  };
}

function updateReportsUI(metrics, productsData) {
  // Update summary cards
  document.getElementById('totalSales').textContent = formatCurrency(metrics.totalSales);
  document.getElementById('totalTransactions').textContent = metrics.totalTransactions;
  document.getElementById('topProduct').textContent = metrics.topProduct;
  document.getElementById('lowStockCount').textContent = metrics.lowStockCount;
  
  // Update low stock items
  const lowStockContainer = document.getElementById('lowStockItems');
  
  if (metrics.lowStockCount === 0) {
    lowStockContainer.innerHTML = '<p>All items are sufficiently stocked</p>';
  } else {
    let html = '';
    
    // Low stock items
    if (metrics.lowStockItems.length > 0) {
      html += '<h4>Low Stock:</h4>';
      metrics.lowStockItems.forEach(item => {
        html += `
          <div class="low-stock-item">
            <span class="name">${item.name}</span>
            <span class="stock">${item.stock} left</span>
          </div>
        `;
      });
    }
    
    // Out of stock items
    if (metrics.outOfStockItems.length > 0) {
      html += '<h4>Out of Stock:</h4>';
      metrics.outOfStockItems.forEach(item => {
        html += `
          <div class="low-stock-item">
            <span class="name">${item.name}</span>
            <span class="stock">0 left</span>
          </div>
        `;
      });
    }
    
    lowStockContainer.innerHTML = html;
  }
}

function generateSalesChart(salesData) {
  // Group sales by day for the chart
  const salesByDay = {};
  
  salesData.forEach(sale => {
    const date = new Date(sale.date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
    
    if (!salesByDay[date]) {
      salesByDay[date] = 0;
    }
    
    salesByDay[date] += sale.total;
  });
  
  // Prepare chart data
  const labels = Object.keys(salesByDay);
  const data = Object.values(salesByDay);
  
  // Destroy existing chart if it exists
  if (salesChart) {
    salesChart.destroy();
  }
  
  // Create new chart
  const ctx = document.getElementById('salesChart').getContext('2d');
  salesChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Daily Sales ($)',
        data: data,
        backgroundColor: 'rgba(67, 97, 238, 0.7)',
        borderColor: 'rgba(67, 97, 238, 1)',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top'
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `Sales: ${formatCurrency(context.parsed.y)}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return formatCurrency(value);
            }
          }
        }
      }
    }
  });
}

function exportReportsToCSV() {
  const salesData = window.currentSalesData || [];
  
  if (salesData.length === 0) {
    showToast('No data to export', 'error');
    return;
  }
  
  // Create CSV header
  let csv = 'Sale ID,Date,Total,Items\n';
  
  // Add data rows
  salesData.forEach(sale => {
    const items = sale.items.map(item => {
      const productName = window.inventoryProducts?.find(p => p.id === item.product_id)?.name || 'Unknown';
      return `${productName} (x${item.quantity} @ ${formatCurrency(item.price)})`;
    }).join('; ');
    
    csv += `${sale.id},${new Date(sale.date).toLocaleString()},${sale.total},"${items}"\n`;
  });
  
  // Create download link
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('hidden', '');
  a.setAttribute('href', url);
  a.setAttribute('download', `sales_report_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  
  showToast('Report exported successfully', 'success');
}

// Make functions available globally
window.initReports = initReports;