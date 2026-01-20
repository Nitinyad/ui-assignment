// Load customers from localStorage on page load
let customers = JSON.parse(localStorage.getItem('bankCustomers')) || [];
let currentCustomer = null;
let loggedIn = false;

// Save to localStorage whenever customers array changes
function saveCustomers() {
  localStorage.setItem('bankCustomers', JSON.stringify(customers));
}

// Load on page start
saveCustomers(); // Ensures empty array exists

function showPage(id) {
  const pages = document.querySelectorAll('.page');
  pages.forEach(p => p.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  clearMessages();
  
  if (['depositPage', 'withdrawPage'].includes(id) && currentCustomer) {
    document.getElementById(id === 'depositPage' ? 'depositAccountNumber' : 'withdrawAccountNumber')
      .innerText = currentCustomer.accountNumber;
  }
  if (id === 'editPage' && currentCustomer) fillEditForm();
  if (id === 'homePage' && currentCustomer) refreshHome();
}

function clearMessages() {
  ['registerMessage','loginMessage','editMessage','depositMessage','withdrawMessage']
    .forEach(id => document.getElementById(id).innerHTML = '');
}

function randomAccountNumber() {
  return 'AC' + Math.floor(1000000000 + Math.random() * 9000000000);
}

function registerCustomer() {
  const aadhar = document.getElementById('regAadhar').value.trim();
  const firstName = document.getElementById('regFirstName').value.trim();
  const lastName = document.getElementById('regLastName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirmPassword').value;
  const address = document.getElementById('regAddress').value.trim();
  const contact = document.getElementById('regContact').value.trim();
  const msg = document.getElementById('registerMessage');
  
  msg.className = '';

  // Check if Aadhar already exists
  if (customers.find(c => c.aadhar === aadhar)) {
    msg.className = 'error';
    msg.innerText = 'Aadhar already registered!';
    return;
  }

  if (!aadhar || !firstName || !lastName || !email || !password || !confirmPassword || !address || !contact) {
    msg.className = 'error';
    msg.innerText = 'All fields are required.';
    return;
  }
  
  if (password !== confirmPassword) {
    msg.className = 'error';
    msg.innerText = 'Passwords do not match.';
    return;
  }

  const accountNumber = randomAccountNumber();
  const newCustomer = {
    aadhar, firstName, lastName, email, password, address, contact,
    accountNumber, balance: 0, pan: '', dob: '', gender: '', maritalStatus: ''
  };
  
  customers.push(newCustomer);
  saveCustomers();  // ⭐ SAVE TO LOCALSTORAGE
  
  msg.className = 'success';
  msg.innerHTML = 
    '✅ Registration successful!<br>Account: <strong>' + accountNumber + '</strong><br>Name: <strong>' + firstName + ' ' + lastName + '</strong><br><button onclick="goToLoginAfterRegister()">Go to Login</button>';
  
  // Clear form
  document.getElementById('regAadhar').value = '';
  document.getElementById('regFirstName').value = '';
  document.getElementById('regLastName').value = '';
  document.getElementById('regEmail').value = '';
  document.getElementById('regPassword').value = '';
  document.getElementById('regConfirmPassword').value = '';
  document.getElementById('regAddress').value = '';
  document.getElementById('regContact').value = '';
}

function goToLoginAfterRegister() {
  showPage('loginPage');
  document.getElementById('loginMessage').className = 'success';
  document.getElementById('loginMessage').innerText = 'Use Account Number & Password to login.';
}

function loginCustomer() {
  const acc = document.getElementById('loginAccountNumber').value.trim();
  const pwd = document.getElementById('loginPassword').value;
  const msg = document.getElementById('loginMessage');
  
  msg.className = '';

  currentCustomer = customers.find(c => c.accountNumber === acc && c.password === pwd);
  
  if (currentCustomer) {
    loggedIn = true;
    msg.className = 'success';
    msg.innerText = '✅ Login successful!';
    refreshHome();
    showPage('homePage');
  } else {
    msg.className = 'error';
    msg.innerText = '❌ Invalid Account Number or Password.';
  }
}

function logoutCustomer() {
  loggedIn = false;
  currentCustomer = null;
  showPage('loginPage');
}

function refreshHome() {
  document.getElementById('homeCustomerName').innerText = currentCustomer.firstName + ' ' + currentCustomer.lastName;
  document.getElementById('homeAccountNumber').innerText = currentCustomer.accountNumber;
  document.getElementById('homeBalance').innerText = currentCustomer.balance.toFixed(2);
}

function fillEditForm() {
  document.getElementById('editCustomerName').value = currentCustomer.firstName + ' ' + currentCustomer.lastName;
  document.getElementById('editAccountNumber').value = currentCustomer.accountNumber;
  document.getElementById('editAadhar').value = currentCustomer.aadhar;
  document.getElementById('editPan').value = currentCustomer.pan;
  document.getElementById('editDob').value = currentCustomer.dob;
  document.getElementById('editGender').value = currentCustomer.gender;
  document.getElementById('editMarital').value = currentCustomer.maritalStatus;
  document.getElementById('editEmail').value = currentCustomer.email;
  document.getElementById('editAddress').value = currentCustomer.address;
  document.getElementById('editContact').value = currentCustomer.contact;
}

function updateCustomer() {
  if (!currentCustomer || !loggedIn) return;
  
  const fullName = document.getElementById('editCustomerName').value.trim();
  const parts = fullName.split(' ');
  currentCustomer.firstName = parts[0] || '';
  currentCustomer.lastName = parts.slice(1).join(' ') || '';
  currentCustomer.aadhar = document.getElementById('editAadhar').value.trim();
  currentCustomer.pan = document.getElementById('editPan').value.trim();
  currentCustomer.dob = document.getElementById('editDob').value;
  currentCustomer.gender = document.getElementById('editGender').value;
  currentCustomer.maritalStatus = document.getElementById('editMarital').value;
  currentCustomer.email = document.getElementById('editEmail').value.trim();
  currentCustomer.address = document.getElementById('editAddress').value.trim();
  currentCustomer.contact = document.getElementById('editContact').value.trim();
  
  saveCustomers();  // ⭐ SAVE UPDATES
  
  document.getElementById('editMessage').className = 'success';
  document.getElementById('editMessage').innerText = '✅ Profile updated successfully!';
  refreshHome();
}

function depositMoney() {
  if (!currentCustomer || !loggedIn) return;
  const amt = parseFloat(document.getElementById('depositAmount').value);
  const msg = document.getElementById('depositMessage');
  
  msg.className = '';
  if (isNaN(amt) || amt <= 0) {
    msg.className = 'error';
    msg.innerText = '❌ Enter valid amount.';
    return;
  }
  
  currentCustomer.balance += amt;
  saveCustomers();  // ⭐ SAVE BALANCE
  msg.className = 'success';
  msg.innerText = `✅ Deposited ₹${amt.toFixed(2)}. New Balance: ₹${currentCustomer.balance.toFixed(2)}`;
  document.getElementById('depositAmount').value = '';
  refreshHome();
}

function withdrawMoney() {
  if (!currentCustomer || !loggedIn) return;
  const amt = parseFloat(document.getElementById('withdrawAmount').value);
  const msg = document.getElementById('withdrawMessage');
  
  msg.className = '';
  if (isNaN(amt) || amt <= 0) {
    msg.className = 'error';
    msg.innerText = '❌ Enter valid amount.';
    return;
  }
  if (amt > currentCustomer.balance) {
    msg.className = 'error';
    msg.innerText = '❌ Insufficient balance.';
    return;
  }
  
  currentCustomer.balance -= amt;
  saveCustomers();  // ⭐ SAVE BALANCE
  msg.className = 'success';
  msg.innerText = `✅ Withdrawn ₹${amt.toFixed(2)}. New Balance: ₹${currentCustomer.balance.toFixed(2)}`;
  document.getElementById('withdrawAmount').value = '';
  refreshHome();
}
