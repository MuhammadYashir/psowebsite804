// admin.js - Admin Panel Functionality

function initAdmin() {
  loadUsers();
  setupAdminEventListeners();
  loadSettings();
  loadActivityLogs();
}

function setupAdminEventListeners() {
  // Add User button
  document.getElementById('addUserBtn').addEventListener('click', () => {
    openUserModal();
  });
  
  // Settings form submission
  document.getElementById('settingsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    saveSettings();
  });
}

function loadUsers() {
  const tableBody = document.getElementById('usersTableBody');
  tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Loading users...</td></tr>';
  
  // Fetch users from Supabase
  supabase.from('users').select().then(({ data, error }) => {
    if (error) {
      tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center; color: red;">Error loading users</td></tr>';
      console.error('Error loading users:', error);
      return;
    }
    
    displayUsers(data);
  });
}

function displayUsers(users) {
  const tableBody = document.getElementById('usersTableBody');
  
  if (!users || users.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No users found</td></tr>';
    return;
  }
  
  tableBody.innerHTML = '';
  
  users.forEach(user => {
    const row = document.createElement('tr');
    const statusClass = user.status === 'active' ? 'status-active' : 'status-inactive';
    
    row.innerHTML = `
      <td>${user.name}</td>
      <td>${user.email}</td>
      <td>${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</td>
      <td class="${statusClass}">${user.status.charAt(0).toUpperCase() + user.status.slice(1)}</td>
      <td>
        <button class="action-btn edit-btn" data-id="${user.id}" title="Edit User">
          <i class="fas fa-edit"></i>
        </button>
        <button class="action-btn delete-btn" data-id="${user.id}" title="Delete User">
          <i class="fas fa-trash"></i>
        </button>
        <button class="action-btn ${user.status === 'active' ? 'delete-btn' : 'edit-btn'}" data-id="${user.id}" data-action="${user.status === 'active' ? 'deactivate' : 'activate'}" title="${user.status === 'active' ? 'Deactivate' : 'Activate'} User">
          <i class="fas fa-${user.status === 'active' ? 'times' : 'check'}"></i>
        </button>
      </td>
    `;
    
    tableBody.appendChild(row);
  });
  
  // Add event listeners
  document.querySelectorAll('.edit-btn[data-id]').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = parseInt(e.target.closest('.edit-btn').getAttribute('data-id'));
      editUser(id);
    });
  });
  
  document.querySelectorAll('.delete-btn[data-id]').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = parseInt(e.target.closest('.delete-btn').getAttribute('data-id'));
      deleteUser(id);
    });
  });
  
  document.querySelectorAll('button[data-action]').forEach(button => {
    button.addEventListener('click', (e) => {
      const id = parseInt(e.target.closest('button').getAttribute('data-id'));
      const action = e.target.closest('button').getAttribute('data-action');
      toggleUserStatus(id, action);
    });
  });
}

function openUserModal(userId = null) {
  const modal = document.getElementById('userModal');
  const form = document.getElementById('userForm');
  const title = document.getElementById('userModalTitle');
  
  // Reset form
  form.reset();
  document.getElementById('userId').value = '';
  
  if (userId) {
    // Edit existing user
    title.textContent = 'Edit User';
    document.getElementById('userId').value = userId;
    document.getElementById('userPassword').removeAttribute('required');
    document.getElementById('userPassword').placeholder = 'Leave blank to keep current password';
    
    // Fetch user data
    supabase.from('users').select().eq('id', userId).then(({ data, error }) => {
      if (error || data.length === 0) {
        showToast('Error loading user data', 'error');
        return;
      }
      
      const user = data[0];
      document.getElementById('userName').value = user.name;
      document.getElementById('userEmail').value = user.email;
      document.getElementById('userRole').value = user.role;
    });
  } else {
    // Add new user
    title.textContent = 'Add New User';
    document.getElementById('userPassword').setAttribute('required', 'required');
    document.getElementById('userPassword').placeholder = '';
  }
  
  // Show modal
  modal.style.display = 'flex';
  document.getElementById('overlay').style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function editUser(userId) {
  openUserModal(userId);
}

function saveSettings() {
  const businessName = document.querySelector('input[name="businessName"]').value;
  const taxRate = parseFloat(document.querySelector('input[name="taxRate"]').value);
  const lowStock = parseInt(document.querySelector('input[name="lowStock"]').value);
  
  // Validation
  if (!businessName.trim()) {
    showToast('Business name is required', 'error');
    return;
  }
  
  if (isNaN(taxRate) || taxRate < 0 || taxRate > 100) {
    showToast('Please enter a valid tax rate (0-100)', 'error');
    return;
  }
  
  if (isNaN(lowStock) || lowStock < 0) {
    showToast('Please enter a valid low stock threshold', 'error');
    return;
  }
  
  // In a real app, there would be only one settings record with id=1
  const settingsData = {
    id: 1,
    businessName,
    taxRate,
    lowStockThreshold: lowStock
  };
  
  supabase.from('settings').update(settingsData).then(({ data, error }) => {
    if (error) {
      showToast('Error saving settings', 'error');
      console.error('Error saving settings:', error);
      return;
    }
    
    // Update global variables
    window.businessName = businessName;
    window.taxRate = taxRate;
    window.lowStockThreshold = lowStock;
    
    showToast('Settings saved successfully', 'success');
  });
}

function loadSettings() {
  supabase.from('settings').select().then(({ data, error }) => {
    if (error) {
      console.error('Error loading settings:', error);
      return;
    }
    
    if (data && data.length > 0) {
      const settings = data[0];
      window.businessName = settings.businessName;
      window.taxRate = settings.taxRate;
      window.lowStockThreshold = settings.lowStockThreshold;
      
      // Populate form
      document.querySelector('input[name="businessName"]').value = settings.businessName;
      document.querySelector('input[name="taxRate"]').value = settings.taxRate;
      document.querySelector('input[name="lowStock"]').value = settings.lowStockThreshold;
    }
  });
}

function loadActivityLogs() {
  const logsContainer = document.getElementById('logsContainer');
  logsContainer.innerHTML = '<p>Loading activity logs...</p>';
  
  // Fetch logs from Supabase (in a real app, you'd have a logs table)
  // For demo, we'll use the mock logs from supabase.js
  const logs = window.mockData.logs || [];
  
  if (logs.length === 0) {
    logsContainer.innerHTML = '<p>No activity logs found</p>';
    return;
  }
  
  logsContainer.innerHTML = '';
  
  logs.slice(0, 50).forEach(log => {
    const logElement = document.createElement('div');
    logElement.className = 'log-entry';
    logElement.innerHTML = `
      <div class="timestamp">${new Date(log.timestamp).toLocaleString()}</div>
      <div class="message">
        <strong>${log.user}</strong> ${log.action}
        <span style="color: #6c757d; font-size: 0.9em;">(${log.ip})</span>
      </div>
    `;
    
    logsContainer.appendChild(logElement);
  });
}

function toggleUserStatus(userId, action) {
  const newStatus = action === 'activate' ? 'active' : 'inactive';
  
  if (!confirm(`Are you sure you want to ${action} this user?`)) {
    return;
  }
  
  supabase.from('users').update({
    id: userId,
    status: newStatus
  }).then(({ data, error }) => {
    if (error) {
      showToast('Error updating user status', 'error');
      console.error('Error updating user status:', error);
      return;
    }
    
    showToast(`User ${action}d successfully`, 'success');
    loadUsers();
  });
}

function deleteUser(userId) {
  if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
    return;
  }
  
  supabase.from('users').delete().eq('id', userId).then(({ data, error }) => {
    if (error) {
      showToast('Error deleting user', 'error');
      console.error('Error deleting user:', error);
      return;
    }
    
    showToast('User deleted successfully', 'success');
    loadUsers();
  });
}

// Make functions available globally
window.initAdmin = initAdmin;
window.openUserModal = openUserModal;