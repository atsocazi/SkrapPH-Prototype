/* ==========================================
   STATE MANAGEMENT & DATABASES
   ========================================== */
let appState = {
  currentUser: null,
  
  // Market materials and simulated live rates
  materials: [
    { id: "pet", name: "PET Bottles", category: "plastics", rate: 18.50, unit: "kg", trend: 0.02, trendDir: "up", changeVal: "+₱1.20", icon: "recycle" },
    { id: "aluminum", name: "Aluminum Cans", category: "metals", rate: 65.00, unit: "kg", trend: -0.038, trendDir: "down", changeVal: "-₱2.50", icon: "activity" },
    { id: "cardboard", name: "Cardboard", category: "paper", rate: 4.25, unit: "kg", trend: 0.0, trendDir: "steady", changeVal: "Steady", icon: "package" },
    { id: "copper", name: "Copper (Clean)", category: "metals", rate: 320.00, unit: "kg", trend: 0.039, trendDir: "up", changeVal: "+₱12.00", icon: "cpu" },
    { id: "paper", name: "White Paper", category: "paper", rate: 9.00, unit: "kg", trend: 0.058, trendDir: "up", changeVal: "+₱0.50", icon: "file-text" },
    { id: "glass", name: "Glass Bottles", category: "plastics", rate: 2.50, unit: "kg", trend: 0.0, trendDir: "steady", changeVal: "Steady", icon: "glass-water" }
  ],
  
  // Current recyclable log draft
  logCart: [],
  selectedLogMaterial: "pet",
  currentLogWeight: 10,
  
  // Scheduled pickups
  pickups: [
    {
      id: "pickup-1",
      date: "Tue, Oct 24",
      time: "10:00 AM",
      address: "123 Molave St, Brgy. Central, QC",
      collector: "Kuya Ben",
      status: "pending",
      payoutRange: "₱450.00 - ₱520.00",
      estPayout: 485,
      weight: 25,
      items: "PET Bottles (15kg), Alum Cans (10kg)"
    }
  ],
  
  // Chat logs
  chatMessages: [
    { sender: "receiver", text: "Hello Juan! I've accepted your pickup request. I am wrapping up a nearby drop and will head your way shortly." },
    { sender: "receiver", text: "Please secure your recyclables and ensure plastics are dry. Thank you!" }
  ],
  
  // Selected schedule data
  selectedScheduleDate: "",
  selectedScheduleTime: "10:00 AM",
  currentScreen: "login",
  currentMarketsFilter: "all"
};

// LocalStorage Hydration
// Local Database & Session Hydration
function initUsersDatabase() {
  let users = localStorage.getItem("skrapph_users");
  if (!users) {
    // Seed default Juan Dela Cruz account
    const seedUsers = {
      "juan.delacruz@email.com": {
        name: "Juan Dela Cruz",
        email: "juan.delacruz@email.com",
        password: "password123",
        impactCash: 4250.00,
        impactWeight: 124,
        badgeLevel: "Bronze",
        pickups: [
          {
            id: "pickup-1",
            date: "Tue, Oct 24",
            time: "10:00 AM",
            address: "123 Molave St, Brgy. Central, QC",
            collector: "Kuya Ben",
            status: "pending",
            payoutRange: "₱450.00 - ₱520.00",
            estPayout: 485,
            weight: 25,
            items: "PET Bottles (15kg), Alum Cans (10kg)"
          }
        ],
        chatMessages: [
          { sender: "receiver", text: "Hello Juan! I've accepted your pickup request. I am wrapping up a nearby drop and will head your way shortly." },
          { sender: "receiver", text: "Please secure your recyclables and ensure plastics are dry. Thank you!" }
        ]
      }
    };
    localStorage.setItem("skrapph_users", JSON.stringify(seedUsers));
  }
}

function initLocalStorage() {
  initUsersDatabase();
  
  const activeEmail = localStorage.getItem("skrapph_active_user");
  if (activeEmail) {
    const users = JSON.parse(localStorage.getItem("skrapph_users") || "{}");
    const activeUser = users[activeEmail.toLowerCase()];
    if (activeUser) {
      appState.currentUser = activeUser;
      appState.pickups = activeUser.pickups || [];
      appState.chatMessages = activeUser.chatMessages || [];
      return;
    }
  }
  
  appState.currentUser = null;
  appState.pickups = [];
  appState.chatMessages = [];
}

function saveToLocalStorage() {
  if (appState.currentUser) {
    // Sync current session memory lists to the user object
    appState.currentUser.pickups = appState.pickups;
    appState.currentUser.chatMessages = appState.chatMessages;
    
    // Save to users database
    let users = JSON.parse(localStorage.getItem("skrapph_users") || "{}");
    users[appState.currentUser.email.toLowerCase()] = appState.currentUser;
    localStorage.setItem("skrapph_users", JSON.stringify(users));
    
    // Set active session identifier
    localStorage.setItem("skrapph_active_user", appState.currentUser.email.toLowerCase());
  } else {
    localStorage.removeItem("skrapph_active_user");
  }
}

/* ==========================================
   APP NAVIGATION / ROUTER
   ========================================== */
function navigateTo(screenId) {
  const allScreens = document.querySelectorAll('.screen');
  const targetScreen = document.getElementById(`screen-${screenId}`);
  const activeScreen = document.querySelector('.screen.active');
  
  if (!targetScreen) return;
  
  // Save screen state
  appState.currentScreen = screenId;
  
  if (activeScreen) {
    activeScreen.classList.remove('active');
    activeScreen.classList.add('prev');
    
    // Clear layout state after transition
    setTimeout(() => {
      activeScreen.classList.remove('prev');
    }, 300);
  }
  
  targetScreen.classList.remove('next');
  targetScreen.classList.add('active');
  
  // Toggle Bottom Navigation visibility
  const bottomNav = document.getElementById('global-bottom-nav');
  const dashboardViews = ['home', 'markets', 'history', 'account'];
  
  if (dashboardViews.includes(screenId)) {
    bottomNav.style.display = 'flex';
    // Update active state in bottom nav
    const navItems = bottomNav.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      const onclickAttr = item.getAttribute('onclick');
      if (onclickAttr && onclickAttr.includes(screenId)) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  } else {
    bottomNav.style.display = 'none';
  }
  
  // Perform page specific updates
  if (screenId === 'home') {
    renderHomeMetrics();
  } else if (screenId === 'markets') {
    renderMarketsList();
  } else if (screenId === 'history') {
    renderHistoryList();
  } else if (screenId === 'account') {
    renderAccountProfile();
  }
  
  // Update initials avatars across the app
  updateAvatars();
  
  // Refresh icons
  if (window.lucide) {
    lucide.createIcons();
  }
}

function navigateToTab(tabId, element) {
  // Update nav item active classes
  const navItems = document.querySelectorAll('.bottom-nav .nav-item');
  navItems.forEach(item => item.classList.remove('active'));
  element.classList.add('active');
  
  navigateTo(tabId);
}

/* ==========================================
   AUTHENTICATION SIMULATION
   ========================================== */
function showAuthAlert(message, type = 'error') {
  const alertEl = document.getElementById('auth-alert');
  if (!alertEl) return;
  
  if (!message) {
    alertEl.style.display = 'none';
    alertEl.innerHTML = '';
    return;
  }
  
  alertEl.className = `auth-alert ${type}`;
  
  // Decide icon
  let iconName = type === 'error' ? 'alert-circle' : 'check-circle';
  alertEl.innerHTML = `<i data-lucide="${iconName}" style="width:16px;height:16px;flex-shrink:0;"></i> <span>${message}</span>`;
  alertEl.style.display = 'flex';
  
  if (window.lucide) {
    lucide.createIcons();
  }
}

function handleLogin() {
  const emailVal = document.getElementById('login-email').value.trim().toLowerCase();
  const passwordVal = document.getElementById('login-password').value;
  
  if (!emailVal || !passwordVal) {
    showAuthAlert("Please enter both email and password.", "error");
    return;
  }
  
  const users = JSON.parse(localStorage.getItem("skrapph_users") || "{}");
  const user = users[emailVal];
  
  if (!user) {
    showAuthAlert("Account not found. Please register first.", "error");
    return;
  }
  
  if (user.password !== passwordVal) {
    showAuthAlert("Incorrect password. Please try again.", "error");
    return;
  }
  
  showAuthAlert(null); // clear alert
  
  // Login success
  appState.currentUser = user;
  appState.pickups = user.pickups || [];
  appState.chatMessages = user.chatMessages || [];
  saveToLocalStorage();
  
  // Transition to home
  navigateTo('home');
}

function handleRegister() {
  const nameVal = document.getElementById('register-name').value.trim();
  const emailVal = document.getElementById('register-email').value.trim().toLowerCase();
  const passwordVal = document.getElementById('register-password').value;
  
  if (!nameVal || !emailVal || !passwordVal) {
    showAuthAlert("Please fill in all fields.", "error");
    return;
  }
  
  const users = JSON.parse(localStorage.getItem("skrapph_users") || "{}");
  if (users[emailVal]) {
    showAuthAlert("An account with this email already exists. Please log in.", "error");
    return;
  }
  
  // Create new user record
  const newUser = {
    name: nameVal,
    email: emailVal,
    password: passwordVal,
    impactCash: 0.0,
    impactWeight: 0,
    badgeLevel: "Novice",
    pickups: [],
    chatMessages: [
      { sender: "receiver", text: `Hello ${nameVal.split(' ')[0]}! I've accepted your pickup request. I am wrapping up a nearby drop and will head your way shortly.` },
      { sender: "receiver", text: "Please secure your recyclables and ensure plastics are dry. Thank you!" }
    ]
  };
  
  // Save user and log them in
  users[emailVal] = newUser;
  localStorage.setItem("skrapph_users", JSON.stringify(users));
  
  appState.currentUser = newUser;
  appState.pickups = [];
  appState.chatMessages = newUser.chatMessages;
  saveToLocalStorage();
  
  showAuthAlert("Registration successful! Logging you in...", "success");
  
  // Clear inputs
  document.getElementById('register-name').value = '';
  document.getElementById('register-email').value = '';
  document.getElementById('register-password').value = '';
  
  // Navigate to home after brief delay
  setTimeout(() => {
    showAuthAlert(null);
    navigateTo('home');
  }, 1000);
}

function handleLogout() {
  if (confirm("Are you sure you want to log out?")) {
    appState.currentUser = null;
    appState.pickups = [];
    appState.chatMessages = [];
    
    // Clear active session
    localStorage.removeItem("skrapph_active_user");
    
    // Clear login inputs
    document.getElementById('login-email').value = '';
    document.getElementById('login-password').value = '';
    
    // Toggle view to login
    toggleAuthMode('login');
    navigateTo('login');
  }
}

function toggleAuthMode(mode) {
  showAuthAlert(null); // Clear alerts on switch
  const loginContainer = document.getElementById('login-form-container');
  const registerContainer = document.getElementById('register-form-container');
  if (mode === 'register') {
    loginContainer.style.display = 'none';
    registerContainer.style.display = 'block';
  } else {
    loginContainer.style.display = 'block';
    registerContainer.style.display = 'none';
  }
  if (window.lucide) {
    lucide.createIcons();
  }
}

function getInitials(name) {
  if (!name) return "??";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #0E5C2C, #2ECC71)', // Forest Green to Emerald
  'linear-gradient(135deg, #1A73E8, #34A853)', // Blue to Green
  'linear-gradient(135deg, #8E44AD, #9B59B6)', // Purple
  'linear-gradient(135deg, #E67E22, #F1C40F)', // Orange to Yellow
  'linear-gradient(135deg, #2980B9, #3498DB)', // Dark Blue to Light Blue
  'linear-gradient(135deg, #C0392B, #E74C3C)'  // Dark Red to Light Red
];

function getAvatarStyle(name) {
  if (!name) return 'background: var(--primary-color);';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_GRADIENTS.length;
  return `background: ${AVATAR_GRADIENTS[index]};`;
}

function updateAvatars() {
  if (!appState.currentUser) return;
  const initials = getInitials(appState.currentUser.name);
  const avatarStyle = getAvatarStyle(appState.currentUser.name);
  
  const ids = ['header-profile-home', 'header-profile-markets', 'header-profile-history', 'account-avatar-main'];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.innerHTML = `<div class="avatar-initials" style="${avatarStyle}">${initials}</div>`;
    }
  });
}

function handleSocialLoginSim(provider) {
  alert(`Connecting to ${provider}...`);
  // Log in as a social guest user
  const emailVal = `${provider.toLowerCase()}.user@example.com`;
  const nameVal = `${provider} Guest`;
  
  let users = JSON.parse(localStorage.getItem("skrapph_users") || "{}");
  if (!users[emailVal]) {
    users[emailVal] = {
      name: nameVal,
      email: emailVal,
      password: "social-painless-login",
      impactCash: 0.0,
      impactWeight: 0,
      badgeLevel: "Novice",
      pickups: [],
      chatMessages: [
        { sender: "receiver", text: `Hello ${nameVal}! I've accepted your pickup request. I am wrapping up a nearby drop and will head your way shortly.` }
      ]
    };
    localStorage.setItem("skrapph_users", JSON.stringify(users));
  }
  
  appState.currentUser = users[emailVal];
  appState.pickups = appState.currentUser.pickups || [];
  appState.chatMessages = appState.currentUser.chatMessages || [];
  saveToLocalStorage();
  
  navigateTo('home');
}

function togglePasswordVisibility(id) {
  const field = document.getElementById(id);
  const icon = field.nextElementSibling;
  
  if (field.type === "password") {
    field.type = "text";
    icon.setAttribute('data-lucide', 'eye-off');
  } else {
    field.type = "password";
    icon.setAttribute('data-lucide', 'eye');
  }
  lucide.createIcons();
}

/* ==========================================
   DASHBOARD / HOME RENDERING
   ========================================== */
function renderHomeMetrics() {
  document.getElementById('welcome-name').innerText = `Hello, ${appState.currentUser.name.split(' ')[0]}!`;
  document.getElementById('impact-cash').innerText = `₱${appState.currentUser.impactCash.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  document.getElementById('impact-weight').innerText = `${appState.currentUser.impactWeight}kg Waste Diverted`;
  
  // Monthly Goal logic (Diverted / 136kg Goal for Bronze)
  const goalVal = 136;
  const currentVal = appState.currentUser.impactWeight;
  const pct = Math.min(Math.round((currentVal / goalVal) * 100), 100);
  
  document.getElementById('goal-pct').innerText = `${pct}%`;
  document.getElementById('goal-progress-bar').style.width = `${pct}%`;
  
  const msgEl = document.getElementById('goal-badge-msg');
  if (currentVal < goalVal) {
    const diff = goalVal - currentVal;
    msgEl.innerText = `You're ${diff}kg away from your Bronze badge!`;
    appState.currentUser.badgeLevel = "Novice";
  } else if (currentVal >= goalVal && currentVal < 200) {
    msgEl.innerText = `Bronze badge unlocked! You're ${200 - currentVal}kg away from your Silver badge!`;
    appState.currentUser.badgeLevel = "Bronze";
  } else {
    msgEl.innerText = `Silver badge unlocked! You're an environmental superstar!`;
    appState.currentUser.badgeLevel = "Silver";
  }
}

/* ==========================================
   DYNAMIC LOGGER CALCULATOR FLOW
   ========================================== */
function selectLogMaterial(materialId, element) {
  // Highlight UI item
  const selectorItems = document.querySelectorAll('.selector-item');
  selectorItems.forEach(item => item.classList.remove('selected'));
  element.classList.add('selected');
  
  appState.selectedLogMaterial = materialId;
  const mat = appState.materials.find(m => m.id === materialId);
  if (mat) {
    document.getElementById('log-est-rate').innerText = `₱${mat.rate.toFixed(2)}/kg`;
    updateLogWeight(appState.currentLogWeight);
  }
}

function updateLogWeight(weight) {
  appState.currentLogWeight = parseFloat(weight);
  document.getElementById('log-weight-val').innerText = weight;
  document.getElementById('log-weight-slider').value = weight;
  
  const mat = appState.materials.find(m => m.id === appState.selectedLogMaterial);
  if (mat) {
    const total = mat.rate * appState.currentLogWeight;
    document.getElementById('log-est-payout').innerText = `₱${total.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}`;
  }
}

function addItemToLogCart() {
  const mat = appState.materials.find(m => m.id === appState.selectedLogMaterial);
  if (!mat) return;
  
  const weight = appState.currentLogWeight;
  const payout = mat.rate * weight;
  
  // Add to app draft state
  appState.logCart.push({
    id: Date.now().toString(),
    materialId: mat.id,
    name: mat.name,
    weight: weight,
    payout: payout
  });
  
  // Render layout updates
  renderLogCart();
  
  // Reset weight slider to default
  updateLogWeight(10);
}

function deleteCartItem(itemId) {
  appState.logCart = appState.logCart.filter(item => item.id !== itemId);
  renderLogCart();
}

function renderLogCart() {
  const cartSection = document.getElementById('log-cart-section');
  const cartList = document.getElementById('cart-items-list');
  const nextBtn = document.getElementById('btn-logger-next');
  
  if (appState.logCart.length === 0) {
    cartSection.style.display = 'none';
    nextBtn.disabled = true;
    nextBtn.innerText = "Schedule Pickup for Draft";
    return;
  }
  
  cartSection.style.display = 'block';
  nextBtn.disabled = false;
  
  let cartHTML = '';
  let grandTotal = 0;
  let totalWeight = 0;
  
  appState.logCart.forEach(item => {
    grandTotal += item.payout;
    totalWeight += item.weight;
    
    cartHTML += `
      <div class="cart-item">
        <div>
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-weight">${item.weight} kg</div>
        </div>
        <div style="display:flex; align-items:center; gap:12px;">
          <span class="cart-item-price">₱${item.payout.toFixed(2)}</span>
          <i data-lucide="trash-2" class="cart-item-delete" onclick="deleteCartItem('${item.id}')"></i>
        </div>
      </div>
    `;
  });
  
  cartList.innerHTML = cartHTML;
  document.getElementById('cart-total-price').innerText = `₱${grandTotal.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2})}`;
  nextBtn.innerText = `Schedule Pickup (${totalWeight}kg - ₱${Math.round(grandTotal)})`;
  
  if (window.lucide) {
    lucide.createIcons();
  }
}

function handleLoggerNext() {
  if (appState.logCart.length > 0) {
    navigateTo('schedule');
  }
}

/* ==========================================
   SCHEDULE PICKUP FLOW
   ========================================== */
function generateScheduleDates() {
  const dateRow = document.getElementById('schedule-date-row');
  let dateHTML = '';
  
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
  const startDay = new Date();
  startDay.setDate(startDay.getDate() + 1); // Pickups start tomorrow
  
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDay);
    d.setDate(startDay.getDate() + i);
    
    const dayLabel = daysOfWeek[d.getDay()];
    const dateNum = d.getDate();
    const monthLabel = months[d.getMonth()];
    const fullDateVal = `${dayLabel}, ${monthLabel} ${dateNum}`;
    
    const isSelected = i === 1 ? 'selected' : ''; // Pre-select second available day (matches Oct 24 Tuesday mockup logic)
    if (isSelected) {
      appState.selectedScheduleDate = fullDateVal;
    }
    
    dateHTML += `
      <div class="date-pill ${isSelected}" data-date="${fullDateVal}" onclick="selectDatePill('${fullDateVal}', this)">
        <span class="date-pill-day">${dayLabel}</span>
        <span class="date-pill-num">${dateNum}</span>
      </div>
    `;
  }
  
  dateRow.innerHTML = dateHTML;
}

function selectDatePill(dateVal, element) {
  const pills = document.querySelectorAll('.date-pill');
  pills.forEach(p => p.classList.remove('selected'));
  element.classList.add('selected');
  appState.selectedScheduleDate = dateVal;
}

function selectTimeSlot(timeVal, element) {
  const slots = document.querySelectorAll('.time-slot');
  slots.forEach(s => s.classList.remove('selected'));
  element.classList.add('selected');
  appState.selectedScheduleTime = timeVal;
}

function confirmPickupSchedule() {
  const address = document.getElementById('schedule-address').value;
  if (!address.trim()) {
    alert("Please enter a pickup location.");
    return;
  }
  
  // Calculate cart metrics
  let totalWeight = 0;
  let totalPayout = 0;
  let itemsStr = [];
  
  appState.logCart.forEach(item => {
    totalWeight += item.weight;
    totalPayout += item.payout;
    itemsStr.push(`${item.name} (${item.weight}kg)`);
  });
  
  const payoutLow = Math.max(0, Math.floor(totalPayout - (totalPayout * 0.08)));
  const payoutHigh = Math.floor(totalPayout + (totalPayout * 0.08));
  
  const newPickup = {
    id: `pickup-${Date.now()}`,
    date: appState.selectedScheduleDate,
    time: appState.selectedScheduleTime,
    address: address,
    collector: "Kuya Ben",
    status: "pending",
    payoutRange: `₱${payoutLow.toFixed(2)} - ₱${payoutHigh.toFixed(2)}`,
    estPayout: totalPayout,
    weight: totalWeight,
    items: itemsStr.join(', ')
  };
  
  // Add to active pickups list
  appState.pickups.unshift(newPickup);
  saveToLocalStorage();
  
  // Populate confirmation view details
  document.getElementById('confirm-datetime-val').innerText = `${newPickup.date}, ${newPickup.time}`;
  document.getElementById('confirm-payout-val').innerText = newPickup.payoutRange;
  document.getElementById('confirm-address-val').innerText = newPickup.address;
  
  // Reset cart logs
  appState.logCart = [];
  renderLogCart();
  
  navigateTo('confirm');
}

/* ==========================================
   MARKETS SCREEN RENDER & SEARCH
   ========================================== */
function renderMarketsList() {
  const container = document.getElementById('market-items-list');
  let listHTML = '';
  
  const filtered = appState.materials.filter(item => {
    // Category filter
    const matchesCategory = appState.currentMarketsFilter === 'all' || item.category === appState.currentMarketsFilter;
    
    // Search query filter
    const query = document.getElementById('market-search').value.toLowerCase().trim();
    const matchesSearch = item.name.toLowerCase().includes(query);
    
    return matchesCategory && matchesSearch;
  });
  
  if (filtered.length === 0) {
    container.innerHTML = `<p style="text-align:center; padding:30px; font-size:13px; color:var(--neutral-muted);">No materials matches your search.</p>`;
    return;
  }
  
  filtered.forEach(item => {
    const trendClass = item.trendDir === 'up' ? 'up' : (item.trendDir === 'down' ? 'down' : 'steady');
    const trendIcon = item.trendDir === 'up' ? 'trending-up' : (item.trendDir === 'down' ? 'trending-down' : 'minus');
    
    listHTML += `
      <div class="market-item" onclick="openAnalyticsModal('${item.name}', ${item.rate})">
        <div class="market-item-left">
          <div class="market-item-icon-box ${item.category}">
            <i data-lucide="${item.icon}"></i>
          </div>
          <div class="market-item-details">
            <h4>${item.name}</h4>
            <span class="market-item-badge ${item.category}">${item.category}</span>
          </div>
        </div>
        <div class="market-item-right">
          <div class="market-item-price">₱${item.rate.toFixed(2)}/kg</div>
          <div class="market-item-trend ${trendClass}">
            <i data-lucide="${trendIcon}" style="width:10px;height:10px;"></i>
            <span>${item.changeVal}</span>
          </div>
        </div>
      </div>
    `;
  });
  
  container.innerHTML = listHTML;
  if (window.lucide) {
    lucide.createIcons();
  }
}

function filterCategory(catSlug, buttonElement) {
  const chips = document.querySelectorAll('.chip');
  chips.forEach(c => c.classList.remove('active'));
  buttonElement.classList.add('active');
  
  appState.currentMarketsFilter = catSlug;
  renderMarketsList();
}

function filterMarkets() {
  renderMarketsList();
}

/* ==========================================
   HISTORY SCREEN & LIVE SIMULATOR WEIGHING
   ========================================== */
function renderHistoryList() {
  const activeList = document.getElementById('history-active-list');
  const completedList = document.getElementById('history-completed-list');
  
  let activeHTML = '';
  let completedHTML = '';
  
  const pendingPickups = appState.pickups.filter(p => p.status === 'pending');
  const finishedPickups = appState.pickups.filter(p => p.status === 'completed');
  
  // Render Pending Pickups with a Simulator trigger so user can play out the workflow
  if (pendingPickups.length === 0) {
    activeHTML = `<p style="font-size:12px; color:var(--neutral-muted); padding:10px; text-align:center; font-weight:500;">No active pickup requests.</p>`;
  } else {
    pendingPickups.forEach(p => {
      activeHTML += `
        <div class="history-card" style="border-left: 4px solid #FBBC05;">
          <div class="history-card-left">
            <div class="history-icon-box pending">
              <i data-lucide="clock"></i>
            </div>
            <div class="history-details">
              <h4>${p.items || 'Recyclables'}</h4>
              <p>${p.date} • ${p.time}</p>
              <p style="font-size:10px; color:var(--accent-blue); font-weight:700; cursor:pointer; text-decoration:underline; margin-top:4px;" onclick="simulateCollectorArrival('${p.id}')">
                ⚡ Simulate Collector weighing (Approve)
              </p>
            </div>
          </div>
          <div class="history-card-right">
            <div class="history-payout pending">${p.payoutRange.split(' - ')[0]}</div>
            <div class="history-weight">${p.weight} kg est.</div>
          </div>
        </div>
      `;
    });
  }
  
  // Render Completed Pickups
  if (finishedPickups.length === 0) {
    completedHTML = `<p style="font-size:12px; color:var(--neutral-muted); padding:10px; text-align:center; font-weight:500;">No completed drops yet.</p>`;
  } else {
    finishedPickups.forEach(p => {
      completedHTML += `
        <div class="history-card" style="border-left: 4px solid #34A853;">
          <div class="history-card-left">
            <div class="history-icon-box completed">
              <i data-lucide="check-circle-2"></i>
            </div>
            <div class="history-details">
              <h4>${p.items || 'Recyclables'}</h4>
              <p>${p.date} • Completed by ${p.collector}</p>
            </div>
          </div>
          <div class="history-card-right">
            <div class="history-payout completed">+₱${p.estPayout.toFixed(2)}</div>
            <div class="history-weight">${p.weight} kg</div>
          </div>
        </div>
      `;
    });
  }
  
  activeList.innerHTML = activeHTML;
  completedList.innerHTML = completedHTML;
  if (window.lucide) {
    lucide.createIcons();
  }
}

function simulateCollectorArrival(pickupId) {
  const pickup = appState.pickups.find(p => p.id === pickupId);
  if (!pickup) return;
  
  const finalWeightVal = prompt(`Simulate actual weighed scales. Enter final weight in kg:`, pickup.weight);
  if (finalWeightVal === null) return; // cancelled
  
  const numericWeight = parseFloat(finalWeightVal);
  if (isNaN(numericWeight) || numericWeight <= 0) {
    alert("Please enter a valid weight!");
    return;
  }
  
  // Re-calculate actual payout based on final weight ratio
  const actualRatio = numericWeight / pickup.weight;
  const finalPayout = Math.round(pickup.estPayout * actualRatio);
  
  // Update state values
  pickup.status = 'completed';
  pickup.weight = numericWeight;
  pickup.estPayout = finalPayout;
  
  // Add to Juan's running dashboard totals
  appState.currentUser.impactWeight += numericWeight;
  appState.currentUser.impactCash += finalPayout;
  
  // Push notification alert
  alert(`Kuya Ben completed weighing!\n\nScale Weight: ${numericWeight}kg\nScale Payout: ₱${finalPayout.toFixed(2)}\n\nYour dashboard stats have been updated! Check the Home tab.`);
  
  saveToLocalStorage();
  renderHistoryList();
}

/* ==========================================
   ACCOUNT VIEW RENDER
   ========================================== */
function renderAccountProfile() {
  document.getElementById('account-name-val').innerText = appState.currentUser.name;
  document.getElementById('stat-diverted').innerText = `${appState.currentUser.impactWeight} kg`;
  document.getElementById('stat-co2').innerText = `${Math.round(appState.currentUser.impactWeight * 1.5)} kg`;
  document.getElementById('stat-payout').innerText = `₱${Math.round(appState.currentUser.impactCash).toLocaleString()}`;
  
  // Badges unlock visuals
  const weight = appState.currentUser.impactWeight;
  const badgeBronze = document.getElementById('badge-bronze');
  const badgeSilver = document.getElementById('badge-silver');
  const badgeGold = document.getElementById('badge-gold');
  
  if (weight >= 136) {
    badgeBronze.style.opacity = '1';
  } else {
    badgeBronze.style.opacity = '0.3';
  }
  
  if (weight >= 200) {
    badgeSilver.style.opacity = '1';
    badgeSilver.querySelector('div').style.boxShadow = '0 4px 8px rgba(192,192,192,0.4)';
  } else {
    badgeSilver.style.opacity = '0.3';
    badgeSilver.querySelector('div').style.boxShadow = 'none';
  }
  
  if (weight >= 300) {
    badgeGold.style.opacity = '1';
    badgeGold.querySelector('div').style.boxShadow = '0 4px 8px rgba(255,215,0,0.4)';
  } else {
    badgeGold.style.opacity = '0.3';
    badgeGold.querySelector('div').style.boxShadow = 'none';
  }
}

/* ==========================================
   INTERACTIVE CHAT ENGINE WITH KUYA BEN
   ========================================== */
function openChatWithCollector() {
  document.getElementById('chat-modal').classList.add('active');
  renderChatMessages();
}

function closeChatWithCollector() {
  document.getElementById('chat-modal').classList.remove('active');
}

function closeChatOnOverlayClick(e) {
  if (e.target.id === 'chat-modal') {
    closeChatWithCollector();
  }
}

function renderChatMessages() {
  const container = document.getElementById('chat-messages');
  let chatHTML = '';
  
  appState.chatMessages.forEach(msg => {
    chatHTML += `
      <div class="msg-bubble ${msg.sender}">${msg.text}</div>
    `;
  });
  
  container.innerHTML = chatHTML;
  container.scrollTop = container.scrollHeight;
}

function sendChatMessage() {
  const input = document.getElementById('chat-input-field');
  const text = input.value.trim();
  if (!text) return;
  
  // Add user bubble
  appState.chatMessages.push({ sender: 'sender', text: text });
  input.value = '';
  renderChatMessages();
  saveToLocalStorage();
  
  // Auto responder simulator
  setTimeout(() => {
    let reply = "Copy that! I will call you when I am outside your street. Thanks!";
    const query = text.toLowerCase();
    
    if (query.includes('time') || query.includes('when') || query.includes('arrive') || query.includes('eta')) {
      reply = "Checking Google Maps, I am about 15 minutes away from Molave street. Please have the items ready.";
    } else if (query.includes('price') || query.includes('rate') || query.includes('payout') || query.includes('cash')) {
      reply = "I will bring my digital hanging scale. We will weigh everything together, and I will pay out based on the app rates.";
    } else if (query.includes('location') || query.includes('address') || query.includes('where')) {
      reply = "Yes, I am heading to 123 Molave St. See you in a few minutes.";
    }
    
    appState.chatMessages.push({ sender: 'receiver', text: reply });
    renderChatMessages();
    saveToLocalStorage();
  }, 1200);
}

/* ==========================================
   NEARBY SHOPS MAP SIMULATOR
   ========================================== */
function openMapModal() {
  document.getElementById('map-modal').classList.add('active');
}

function closeMapModal() {
  document.getElementById('map-modal').classList.remove('active');
  document.getElementById('shop-details-box').style.display = 'none';
}

function closeMapOnOverlayClick(e) {
  if (e.target.id === 'map-modal') {
    closeMapModal();
  }
}

function selectShopPin(name, rates) {
  const box = document.getElementById('shop-details-box');
  document.getElementById('shop-detail-name').innerText = name;
  document.getElementById('shop-detail-rates').innerText = `Buying Rates: ${rates}`;
  box.style.display = 'block';
}

/* ==========================================
   ANALYTICS CHART MODAL
   ========================================== */
function openAnalyticsModal(matName = "PET Bottles", rate = 18.50) {
  document.getElementById('analytics-modal').classList.add('active');
  
  // Adjust charts data values if needed based on material selected
  const bars = document.querySelectorAll('.chart-bar-sim');
  const daysVal = [rate * 0.93, rate * 0.94, rate * 0.96, rate * 0.97, rate, rate * 1.05];
  
  bars.forEach((bar, index) => {
    const val = daysVal[index].toFixed(2);
    bar.setAttribute('data-val', `₱${val}`);
    bar.style.height = `${(daysVal[index] / (rate * 1.1)) * 90}%`;
  });
}

function closeAnalyticsModal() {
  document.getElementById('analytics-modal').classList.remove('active');
}

function closeAnalyticsOnOverlayClick(e) {
  if (e.target.id === 'analytics-modal') {
    closeAnalyticsModal();
  }
}

/* ==========================================
   INITIALIZATION
   ========================================== */
document.addEventListener('DOMContentLoaded', () => {
  // 1. Clock Updates
  function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    
    // pad zero
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;
    
    document.getElementById('status-time').innerText = `${hours}:${minutes}`;
  }
  setInterval(updateClock, 60000);
  updateClock();
  
  // 2. Hydrate localstorage state
  initLocalStorage();
  
  // 3. Initialize scheduling calendar dates
  generateScheduleDates();
  
  // 4. Set starting page defaults
  if (appState.currentUser) {
    navigateTo('home');
  } else {
    navigateTo('login');
  }
});
