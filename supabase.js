
// supabase.js - Supabase Client Configuration

// Initialize Supabase client
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// In a real app, you would get these from environment variables
// For demo purposes, we'll use mock data and functions

// Mock Supabase client for demonstration
const supabase = {
  // Mock authentication
  auth: {
    signIn: async (email, password) => {
      // In real app: return await supabaseClient.auth.signIn({ email, password });
      console.log('Signing in with:', email);
      return { user: { id: '1', email, role: 'cashier' }, error: null };
    },
    signOut: async () => {
      // In real app: return await supabaseClient.auth.signOut();
      console.log('Signing out');
      return { error: null };
    },
    onAuthStateChange: (callback) => {
      // In real app: return supabaseClient.auth.onAuthStateChange(callback);
      console.log('Auth state change listener added');
      return { data: { subscription: {} }, error: null };
    }
  },

  // Mock database functions
  from: (table) => {
    return {
      select: async (columns = '*') => {
        // Mock implementation
        console.log(`Selecting ${columns} from ${table}`);
        return await mockSelect(table);
      },
      insert: async (data) => {
        console.log(`Inserting into ${table}:`, data);
        return await mockInsert(table, data);
      },
      update: async (data) => {
        console.log(`Updating ${table}:`, data);
        return await mockUpdate(table, data);
      },
      delete: async () => {
        console.log(`Deleting from ${table}`);
        return await mockDelete(table);
      },
      eq: async (column, value) => {
        console.log(`Filtering ${table} where ${column} = ${value}`);
        return await mockFilter(table, column, value);
      },
      // Chainable methods
      from: (nextTable) => supabase.from(nextTable)
    };
  }
};

// Mock data storage
let mockData = {
  products: [
    { id: 1, name: 'Espresso', category: 'Beverages', price: 3.50, stock: 120, barcode: '123456789012', image: 'https://via.placeholder.com/150?text=Espresso' },
    { id: 2, name: 'Cappuccino', category: 'Beverages', price: 4.50, stock: 85, barcode: '123456789013', image: 'https://via.placeholder.com/150?text=Cappuccino' },
    { id: 3, name: 'Croissant', category: 'Bakery', price: 2.99, stock: 23, barcode: '123456789014', image: 'https://via.placeholder.com/150?text=Croissant' },
    { id: 4, name: 'Milk Chocolate Bar', category: 'Snacks', price: 1.99, stock: 156, barcode: '123456789015', image: 'https://via.placeholder.com/150?text=Chocolate' },
    { id: 5, name: 'Greek Yogurt', category: 'Dairy', price: 3.25, stock: 42, barcode: '123456789016', image: 'https://via.placeholder.com/150?text=Yogurt' },
    { id: 6, name: 'Almond Milk', category: 'Dairy', price: 2.99, stock: 3, barcode: '123456789017', image: 'https://via.placeholder.com/150?text=AlmondMilk' },
    { id: 7, name: 'Blueberry Muffin', category: 'Bakery', price: 3.49, stock: 8, barcode: '123456789018', image: 'https://via.placeholder.com/150?text=Muffin' },
    { id: 8, name: 'Potato Chips', category: 'Snacks', price: 1.49, stock: 201, barcode: '123456789019', image: 'https://via.placeholder.com/150?text=Chips' }
  ],
  sales: [
    { id: 1, date: '2024-01-15T08:30:00', total: 12.47, items: [
      { product_id: 1, quantity: 2, price: 3.50 },
      { product_id: 3, quantity: 1, price: 2.99 },
      { product_id: 8, quantity: 1, price: 1.49 }
    ]},
    { id: 2, date: '2024-01-15T12:15:00', total: 9.49, items: [
      { product_id: 2, quantity: 1, price: 4.50 },
      { product_id: 4, quantity: 2, price: 1.99 },
      { product_id: 5, quantity: 1, price: 3.25 }
    ]},
    { id: 3, date: '2024-01-15T17:45:00', total: 18.97, items: [
      { product_id: 1, quantity: 1, price: 3.50 },
      { product_id: 2, quantity: 2, price: 4.50 },
      { product_id: 3, quantity: 2, price: 2.99 }
    ]},
    { id: 4, date: '2024-01-16T09:20:00', total: 7.98, items: [
      { product_id: 4, quantity: 4, price: 1.99 }
    ]},
    { id: 5, date: '2024-01-16T13:10:00', total: 15.22, items: [
      { product_id: 5, quantity: 2, price: 3.25 },
      { product_id: 6, quantity: 1, price: 2.99 },
      { product_id: 7, quantity: 1, price: 3.49 },
      { product_id: 8, quantity: 1, price: 1.49 }
    ]}
  ],
  users: [
    { id: 1, name: 'Alex Rivera', email: 'alex@example.com', role: 'cashier', status: 'active' },
    { id: 2, name: 'Sam Chen', email: 'sam@example.com', role: 'manager', status: 'active' },
    { id: 3, name: 'Jordan Smith', email: 'jordan@example.com', role: 'admin', status: 'active' },
    { id: 4, name: 'Taylor Kim', email: 'taylor@example.com', role: 'cashier', status: 'inactive' }
  ],
  settings: {
    businessName: 'My Smart Shop',
    taxRate: 8,
    lowStockThreshold: 5
  },
  logs: [
    { id: 1, timestamp: '2024-01-16T14:30:22', user: 'Alex Rivera', action: 'Processed sale #5', ip: '192.168.1.10' },
    { id: 2, timestamp: '2024-01-16T13:10:15', user: 'Alex Rivera', action: 'Added 10 units to Almond Milk stock', ip: '192.168.1.10' },
    { id: 3, timestamp: '2024-01-16T10:45:33', user: 'Sam Chen', action: 'Updated price of Croissant to $3.49', ip: '192.168.1.15' },
    { id: 4, timestamp: '2024-01-16T09:20:05', user: 'Alex Rivera', action: 'Processed sale #4', ip: '192.168.1.10' },
    { id: 5, timestamp: '2024-01-15T17:45:10', user: 'Alex Rivera', action: 'Processed sale #3', ip: '192.168.1.10' }
  ]
};

// Mock functions
async function mockSelect(table) {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  if (table === 'settings') {
    return { data: [mockData.settings], error: null };
  }
  
  return { data: mockData[table] || [], error: null };
}

async function mockInsert(table, data) {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  // Generate ID if not provided
  if (!data.id) {
    data.id = Math.max(0, ...(mockData[table] || []).map(item => item.id || 0)) + 1;
  }
  
  // Add to mock data
  if (!mockData[table]) {
    mockData[table] = [];
  }
  mockData[table].push(data);
  
  // Add to logs
  mockData.logs.unshift({
    id: mockData.logs.length + 1,
    timestamp: new Date().toISOString(),
    user: 'Current User',
    action: `Added new ${table.slice(0, -1)}: ${data.name || JSON.stringify(data)}`,
    ip: '192.168.1.100'
  });
  
  return { data, error: null };
}

async function mockUpdate(table, data) {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const id = data.id;
  if (!id) {
    return { data: null, error: 'No ID provided for update' };
  }
  
  const index = mockData[table].findIndex(item => item.id === id);
  if (index === -1) {
    return { data: null, error: 'Record not found' };
  }
  
  mockData[table][index] = { ...mockData[table][index], ...data };
  
  // Add to logs
  mockData.logs.unshift({
    id: mockData.logs.length + 1,
    timestamp: new Date().toISOString(),
    user: 'Current User',
    action: `Updated ${table.slice(0, -1)}: ${data.name || JSON.stringify(data)}`,
    ip: '192.168.1.100'
  });
  
  return { data: mockData[table][index], error: null };
}

async function mockDelete(table, id) {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const index = mockData[table].findIndex(item => item.id === id);
  if (index === -1) {
    return { data: null, error: 'Record not found' };
  }
  
  const deletedItem = mockData[table][index];
  mockData[table].splice(index, 1);
  
  // Add to logs
  mockData.logs.unshift({
    id: mockData.logs.length + 1,
    timestamp: new Date().toISOString(),
    user: 'Current User',
    action: `Deleted ${table.slice(0, -1)}: ${deletedItem.name || JSON.stringify(deletedItem)}`,
    ip: '192.168.1.100'
  });
  
  return { data: deletedItem, error: null };
}

async function mockFilter(table, column, value) {
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const filteredData = mockData[table].filter(item => item[column] === value);
  return { data: filteredData, error: null };
}

// Export for use in other modules
window.supabase = supabase;
window.mockData = mockData;

console.log('Supabase mock client initialized');