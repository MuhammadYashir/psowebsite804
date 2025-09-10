// main.js - Core Application Logic

document.addEventListener('DOMContentLoaded', function() {
  // Tab Navigation
  const tabButtons = document.querySelectorAll('.sidebar nav ul li');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      // Remove active class from all buttons and contents
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));

      // Add active class to clicked button
      button.classList.add('active');

      // Show corresponding content
      const tabId = button.getAttribute('data-tab');
      document.getElementById(tabId).classList.add('active');

      // Initialize tab-specific functionality if needed
      if (tabId === 'dashboard') {
        initDashboard();
      } else if (tabId === 'inventory') {
        initInventory();
      } else if (tabId === 'reports') {
        initReports();
      } else if (tabId === 'admin') {
        initAdmin();
      } else if (tabId === 'ai') {
        initAI();
      }
    });
  });

  // Admin Sub-tab Navigation
  const adminTabButtons = document.querySelectorAll('.admin-tab-btn');
  const adminContents = document.querySelectorAll('.admin-content');

  adminTabButtons.forEach(button => {
    button.addEventListener('click', () => {
      adminTabButtons.forEach(btn => btn.classList.remove('active'));
      adminContents.forEach(content => content.classList.remove('active'));

      button.classList.add('active');
      const adminTabId = button.getAttribute('data-admin-tab');
      document.getElementById(`admin${adminTabId.charAt(0).toUpperCase() + adminTabId.slice(1)}`).classList.add('active');
    });
  });

  // Modal Management
  const modals = document.querySelectorAll('.modal');
  const overlay = document.getElementById('overlay');
  const closeButtons = document.querySelectorAll('.close');

  function openModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
    overlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
    overlay.style.display = 'none';
    document.body.style.overflow = 'auto';
  }

  closeButtons.forEach(button => {
    button.addEventListener('click', () => {
      const modal = button.closest('.modal');
      closeModal(modal.id);
    });
  });

  overlay.addEventListener('click', () => {
    modals.forEach(modal => {
      if (modal.style.display === 'flex') {
        closeModal(modal.id);
      }
    });
  });

  // Logout
  document.getElementById('logoutBtn').addEventListener('click', () => {
    if (confirm('Are you sure you want to log out?')) {
      // In a real app, you would clear auth tokens, etc.
      alert('Logged out successfully!');
      // Redirect to login page
      // window.location.href = 'login.html';
    }
  });

  // Custom Date Range Toggle
  const reportPeriod = document.getElementById('reportPeriod');
  const customDateRange = document.getElementById('customDateRange');

  reportPeriod.addEventListener('change', () => {
    if (reportPeriod.value === 'custom') {
      customDateRange.style.display = 'flex';
    } else {
      customDateRange.style.display = 'none';
    }
  });

  // Initialize the dashboard by default
  initDashboard();

  // Set today's date as default for custom range
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('startDate').value = today;
  document.getElementById('endDate').value = today;

  console.log('SmartPOS AI Application Initialized');
});

// Utility Functions
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function showToast(message, type = 'success') {
  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  
  // Add to body
  document.body.appendChild(toast);
  
  // Trigger reflow to enable transition
  void toast.offsetWidth;
  
  // Add show class for animation
  toast.classList.add('show');
  
  // Remove after 3 seconds
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      document.body.removeChild(toast);
    }, 300);
  }, 3000);
}

// Add toast styles dynamically
const toastStyles = document.createElement('style');
toastStyles.textContent = `
  .toast {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 6px;
    color: white;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    transform: translateX(120%);
    transition: transform 0.3s ease-out;
    z-index: 10000;
    max-width: 300px;
  }
  
  .toast.show {
    transform: translateX(0);
  }
  
  .toast-success {
    background-color: #10b981;
  }
  
  .toast-error {
    background-color: #ef4444;
  }
  
  .toast-info {
    background-color: #3b82f6;
  }
`;
document.head.appendChild(toastStyles);