// ai.js - AI Assistant Functionality

function initAI() {
  setupAIEventListeners();
  setupSuggestionChips();
}

function setupAIEventListeners() {
  // Send button
  document.getElementById('aiSendBtn').addEventListener('click', processAIQuery);
  
  // Enter key in input
  document.getElementById('aiQueryInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      processAIQuery();
    }
  });
}

function setupSuggestionChips() {
  const chips = document.querySelectorAll('.chip');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      document.getElementById('aiQueryInput').value = chip.textContent;
      processAIQuery();
    });
  });
}

function processAIQuery() {
  const input = document.getElementById('aiQueryInput');
  const query = input.value.trim();
  
  if (!query) {
    return;
  }
  
  // Add user message to chat
  addMessageToChat(query, 'user');
  
  // Clear input
  input.value = '';
  
  // Show "AI is thinking" message
  addMessageToChat('Analyzing your request...', 'ai', true);
  
  // Process query (in a real app, this would call an AI API like Gemini or OpenAI)
  setTimeout(() => {
    // Find the loading message and remove it
    const loadingMessages = document.querySelectorAll('.message.ai .bubble:last-child');
    if (loadingMessages.length > 0) {
      const loadingMessage = loadingMessages[loadingMessages.length - 1];
      if (loadingMessage.textContent === 'Analyzing your request...') {
        loadingMessage.closest('.message').remove();
      }
    }
    
    // Generate response based on query
    const response = generateAIResponse(query);
    addMessageToChat(response, 'ai');
  }, 1000 + Math.random() * 1000); // Simulate AI processing time
}

function addMessageToChat(text, sender, isLoading = false) {
  const messagesContainer = document.getElementById('aiMessages');
  
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${sender}`;
  
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  if (sender === 'ai') {
    avatar.innerHTML = '<i class="fas fa-robot"></i>';
  } else {
    avatar.textContent = 'U';
  }
  
  const bubble = document.createElement('div');
  bubble.className = 'bubble';
  bubble.textContent = text;
  
  messageDiv.appendChild(avatar);
  messageDiv.appendChild(bubble);
  
  messagesContainer.appendChild(messageDiv);
  
  // Scroll to bottom
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function generateAIResponse(query) {
  // This is a mock implementation
  // In a real app, you would call an AI API like Gemini or OpenAI
  // with the query and your business data
  
  const lowerQuery = query.toLowerCase();
  
  // Sales insights
  if (lowerQuery.includes('top') && (lowerQuery.includes('product') || lowerQuery.includes('selling'))) {
    if (lowerQuery.includes('week') || lowerQuery.includes('month')) {
      return "Based on your sales data, your top-selling product this month is Cappuccino, with 47 units sold. Espresso is a close second with 42 units.";
    } else {
      return "Your top-selling product overall is Potato Chips, with 201 units in stock and consistently high sales. Espresso and Cappuccino are your top beverage items.";
    }
  }
  
  if (lowerQuery.includes('evening') && lowerQuery.includes('sells')) {
    return "In the evenings (after 5 PM), your Cappuccino and Espresso sales increase by 40% compared to daytime. Consider promoting coffee-based products during evening hours for higher revenue.";
  }
  
  if (lowerQuery.includes('best') && lowerQuery.includes('time') && lowerQuery.includes('sales')) {
    return "Your best time for sales is between 12 PM and 2 PM, accounting for 35% of your daily revenue. The second peak is between 5 PM and 7 PM, with 25% of daily sales.";
  }
  
  // Restocking suggestions
  if (lowerQuery.includes('restock') || lowerQuery.includes('stock') || lowerQuery.includes('reorder')) {
    return "Based on sales velocity and current inventory, I recommend restocking:\n1. Almond Milk (only 3 left, sells 2/day)\n2. Blueberry Muffin (8 left, sells 5/day)\n3. Greek Yogurt (42 left, but high demand)\n\nConsider ordering 2-3x your weekly sales volume for these items.";
  }
  
  if (lowerQuery.includes('low') && lowerQuery.includes('stock')) {
    return "You currently have 2 items with low stock:\n1. Almond Milk: 3 units (threshold: 5)\n2. Blueberry Muffin: 8 units (threshold: 5)\n\nAnd 1 item out of stock:\n- None currently\n\nI've alerted your inventory manager about these items.";
  }
  
  // Profit queries
  if (lowerQuery.includes('profit') && (lowerQuery.includes('last month') || lowerQuery.includes('previous month'))) {
    return "Last month, your total revenue was $2,847.50. After accounting for estimated costs (COGS, labor, overhead), your net profit was approximately $854.25 (30% profit margin). This is 12% higher than the previous month.";
  }
  
  if (lowerQuery.includes('profit') && lowerQuery.includes('today')) {
    return "Today's sales so far total $35.68. Based on your average profit margin of 30%, you've made approximately $10.70 in profit today. Keep up the good work!";
  }
  
  // General sales data
  if (lowerQuery.includes('sales') && (lowerQuery.includes('today') || lowerQuery.includes('day'))) {
    return "Today, you've made 3 sales totaling $35.68. Your average transaction value is $11.89. You're on track to exceed yesterday's total of $27.45.";
  }
  
  if (lowerQuery.includes('sales') && lowerQuery.includes('week')) {
    return "This week (so far), you've made 12 sales totaling $142.80. Your best day was Wednesday with $45.20 in sales. At this rate, you're projected to reach $210 by Sunday.";
  }
  
  // Comparison queries
  if (lowerQuery.includes('compare') || lowerQuery.includes('vs')) {
    return "Comparing this month to last month: Sales are up 18%, average transaction value increased from $10.25 to $12.40, and customer count grew by 12%. Your marketing efforts are paying off!";
  }
  
  // Predictive queries
  if (lowerQuery.includes('predict') || lowerQuery.includes('forecast')) {
    return "Based on current trends, I predict next month's revenue will be approximately $3,200 (±$200). Consider running a promotion on slow-moving items to boost this further.";
  }
  
  // Help / What can you do
  if (lowerQuery.includes('help') || lowerQuery.includes('what can you do') || lowerQuery.includes('features')) {
    return "I can help you with:\n• Sales insights and trends\n• Smart restocking suggestions\n• Profit and revenue calculations\n• Product performance analysis\n• Sales forecasts\n• Business comparisons\n\nTry asking questions like 'What's my top-selling product?' or 'What should I restock?'";
  }
  
  // Default response
  return "I'm still learning to understand all queries. Try asking about sales, products, stock levels, or profit. For example: 'What's my top-selling product this week?' or 'What should I restock?'";
}

// Make functions available globally
window.initAI = initAI;