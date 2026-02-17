// ATM Application - JavaScript

// Initialize accounts data
let accounts = {};
let currentAccount = null;

// Load accounts from localStorage
function loadAccounts() {
    const stored = localStorage.getItem('atmAccounts');
    if (stored) {
        accounts = JSON.parse(stored);
    } else {
        // Create sample accounts
        initializeSampleAccounts();
    }
}

// Generate 12-digit account number
function generateAccountNumber() {
    let accountNumber;
    do {
        // Generate random 12-digit number
        accountNumber = Math.floor(100000000000 + Math.random() * 900000000000).toString();
    } while (accounts[accountNumber]); // Ensure it's unique
    
    return accountNumber;
}

// Initialize sample accounts
function initializeSampleAccounts() {
    accounts = {
        '123456789012': {
            name: 'Anurag Kumar',
            pin: '1234',
            balance: 10000.00,
            transactions: []
        },
        '789012345678': {
            name: 'Ritesh Singh',
            pin: '5678',
            balance: 5000.00,
            transactions: []
        },
        '345678901234': {
            name: 'Priya Sharma',
            pin: '9012',
            balance: 15000.00,
            transactions: []
        }
    };
    saveAccounts();
}

// Save accounts to localStorage
function saveAccounts() {
    localStorage.setItem('atmAccounts', JSON.stringify(accounts));
}

// Add transaction to account
function addTransaction(accountNumber, type, amount, description = '', targetAccount = '') {
    const transaction = {
        date: new Date().toLocaleString('en-IN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }),
        type: type,
        amount: amount,
        description: description,
        targetAccount: targetAccount
    };
    
    accounts[accountNumber].transactions.push(transaction);
    saveAccounts();
}

// Show specific screen
function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show selected screen
    const screen = document.getElementById(screenId);
    if (screen) {
        screen.classList.add('active');
        
        // Load data for specific screens
        if (screenId === 'balanceScreen') {
            updateBalance();
        } else if (screenId === 'historyScreen') {
            loadTransactionHistory();
        } else if (screenId === 'accountInfoScreen') {
            loadAccountInfo();
        }
        
        // Clear messages
        clearMessages();
    }
}

// Clear all messages
function clearMessages() {
    document.querySelectorAll('.message').forEach(msg => {
        msg.classList.remove('success', 'error');
        msg.style.display = 'none';
        msg.textContent = '';
    });
    document.getElementById('loginError').classList.remove('show');
    document.getElementById('loginError').textContent = '';
}

// Handle login
function handleLogin() {
    const accountNumber = document.getElementById('accountNumber').value.trim();
    const pin = document.getElementById('pin').value.trim();
    const errorDiv = document.getElementById('loginError');
    
    // Clear previous errors
    errorDiv.classList.remove('show');
    
    // Validation
    if (!accountNumber || !pin) {
        errorDiv.textContent = 'Please enter both Account Number and PIN';
        errorDiv.classList.add('show');
        return;
    }
    
    if (accountNumber.length !== 12 || !/^\d{12}$/.test(accountNumber)) {
        errorDiv.textContent = 'Account number must be exactly 12 digits';
        errorDiv.classList.add('show');
        return;
    }
    
    // Check if account exists
    if (!accounts[accountNumber]) {
        errorDiv.textContent = 'Account not found!';
        errorDiv.classList.add('show');
        return;
    }
    
    // Verify PIN
    if (accounts[accountNumber].pin !== pin) {
        errorDiv.textContent = 'Invalid PIN!';
        errorDiv.classList.add('show');
        return;
    }
    
    // Login successful
    currentAccount = accountNumber;
    document.getElementById('welcomeMessage').textContent = 
        `Welcome, ${accounts[accountNumber].name}`;
    
    // Clear input fields
    document.getElementById('accountNumber').value = '';
    document.getElementById('pin').value = '';
    
    // Show main menu
    showScreen('mainMenuScreen');
}

// Handle logout
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        currentAccount = null;
        showScreen('loginScreen');
        clearMessages();
    }
}

// Update balance display
function updateBalance() {
    if (currentAccount && accounts[currentAccount]) {
        const balance = accounts[currentAccount].balance;
        document.getElementById('balanceAmount').textContent = 
            `₹${balance.toFixed(2)}`;
    }
}

// Handle deposit
function handleDeposit() {
    const amountInput = document.getElementById('depositAmount');
    const amount = parseFloat(amountInput.value);
    const messageDiv = document.getElementById('depositMessage');
    
    clearMessages();
    
    if (!amount || amount <= 0) {
        messageDiv.textContent = 'Please enter a valid amount greater than 0';
        messageDiv.classList.add('error');
        return;
    }
    
    if (currentAccount && accounts[currentAccount]) {
        accounts[currentAccount].balance += amount;
        addTransaction(currentAccount, 'DEPOSIT', amount, `Deposited ₹${amount.toFixed(2)}`);
        
        messageDiv.textContent = 
            `Successfully deposited ₹${amount.toFixed(2)}. New balance: ₹${accounts[currentAccount].balance.toFixed(2)}`;
        messageDiv.classList.add('success');
        amountInput.value = '';
        
        // Update balance if on balance screen
        if (document.getElementById('balanceScreen').classList.contains('active')) {
            updateBalance();
        }
    }
}

// Handle withdraw
function handleWithdraw() {
    const amountInput = document.getElementById('withdrawAmount');
    const amount = parseFloat(amountInput.value);
    const messageDiv = document.getElementById('withdrawMessage');
    
    clearMessages();
    
    if (!amount || amount <= 0) {
        messageDiv.textContent = 'Please enter a valid amount greater than 0';
        messageDiv.classList.add('error');
        return;
    }
    
    if (currentAccount && accounts[currentAccount]) {
        if (accounts[currentAccount].balance < amount) {
            messageDiv.textContent = 'Insufficient balance!';
            messageDiv.classList.add('error');
            return;
        }
        
        accounts[currentAccount].balance -= amount;
        addTransaction(currentAccount, 'WITHDRAW', amount, `Withdrew ₹${amount.toFixed(2)}`);
        
        messageDiv.textContent = 
            `Successfully withdrew ₹${amount.toFixed(2)}. New balance: ₹${accounts[currentAccount].balance.toFixed(2)}`;
        messageDiv.classList.add('success');
        amountInput.value = '';
        
        // Update balance if on balance screen
        if (document.getElementById('balanceScreen').classList.contains('active')) {
            updateBalance();
        }
    }
}

// Set quick amount for withdrawal
function setQuickAmount(amount) {
    document.getElementById('withdrawAmount').value = amount;
}

// Handle transfer
function handleTransfer() {
    const targetAccount = document.getElementById('transferAccount').value.trim();
    const amountInput = document.getElementById('transferAmount');
    const amount = parseFloat(amountInput.value);
    const messageDiv = document.getElementById('transferMessage');
    
    clearMessages();
    
    if (!targetAccount) {
        messageDiv.textContent = 'Please enter target account number';
        messageDiv.classList.add('error');
        return;
    }
    
    if (targetAccount.length !== 12 || !/^\d{12}$/.test(targetAccount)) {
        messageDiv.textContent = 'Target account number must be exactly 12 digits';
        messageDiv.classList.add('error');
        return;
    }
    
    if (!amount || amount <= 0) {
        messageDiv.textContent = 'Please enter a valid amount greater than 0';
        messageDiv.classList.add('error');
        return;
    }
    
    if (targetAccount === currentAccount) {
        messageDiv.textContent = 'Cannot transfer to your own account!';
        messageDiv.classList.add('error');
        return;
    }
    
    if (!accounts[targetAccount]) {
        messageDiv.textContent = 'Target account does not exist!';
        messageDiv.classList.add('error');
        return;
    }
    
    if (currentAccount && accounts[currentAccount]) {
        if (accounts[currentAccount].balance < amount) {
            messageDiv.textContent = 'Insufficient balance!';
            messageDiv.classList.add('error');
            return;
        }
        
        // Deduct from current account
        accounts[currentAccount].balance -= amount;
        addTransaction(currentAccount, 'TRANSFER_OUT', amount, 
            `Transferred to ${targetAccount}`, targetAccount);
        
        // Add to target account
        accounts[targetAccount].balance += amount;
        addTransaction(targetAccount, 'TRANSFER_IN', amount, 
            `Received from ${currentAccount}`, currentAccount);
        
        messageDiv.textContent = 
            `Successfully transferred ₹${amount.toFixed(2)} to ${targetAccount}. New balance: ₹${accounts[currentAccount].balance.toFixed(2)}`;
        messageDiv.classList.add('success');
        
        document.getElementById('transferAccount').value = '';
        amountInput.value = '';
        
        // Update balance if on balance screen
        if (document.getElementById('balanceScreen').classList.contains('active')) {
            updateBalance();
        }
    }
}

// Load transaction history
function loadTransactionHistory() {
    const historyList = document.getElementById('historyList');
    historyList.innerHTML = '';
    
    if (currentAccount && accounts[currentAccount]) {
        const transactions = accounts[currentAccount].transactions;
        
        if (transactions.length === 0) {
            historyList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No transactions found</p>';
            return;
        }
        
        // Show last 20 transactions (most recent first)
        const recentTransactions = transactions.slice(-20).reverse();
        
        recentTransactions.forEach(txn => {
            const item = document.createElement('div');
            item.className = `history-item ${txn.type.toLowerCase().replace('_', '-')}`;
            
            const isPositive = txn.type === 'DEPOSIT' || txn.type === 'TRANSFER_IN';
            const amountClass = isPositive ? 'positive' : 'negative';
            const amountPrefix = isPositive ? '+' : '-';
            
            let typeText = txn.type.replace('_', ' ').toUpperCase();
            if (txn.type === 'TRANSFER_OUT') {
                typeText = `TRANSFER TO ${txn.targetAccount}`;
            } else if (txn.type === 'TRANSFER_IN') {
                typeText = `TRANSFER FROM ${txn.targetAccount}`;
            }
            
            item.innerHTML = `
                <div class="history-header">
                    <span class="history-type">${typeText}</span>
                    <span class="history-amount ${amountClass}">${amountPrefix}₹${txn.amount.toFixed(2)}</span>
                </div>
                <div class="history-date">${txn.date}</div>
                <div class="history-desc">${txn.description}</div>
            `;
            
            historyList.appendChild(item);
        });
    }
}

// Handle change PIN
function handleChangePin() {
    const oldPin = document.getElementById('oldPin').value.trim();
    const newPin = document.getElementById('newPin').value.trim();
    const confirmPin = document.getElementById('confirmPin').value.trim();
    const messageDiv = document.getElementById('changePinMessage');
    
    clearMessages();
    
    if (!oldPin || !newPin || !confirmPin) {
        messageDiv.textContent = 'Please fill all fields';
        messageDiv.classList.add('error');
        return;
    }
    
    if (currentAccount && accounts[currentAccount]) {
        if (accounts[currentAccount].pin !== oldPin) {
            messageDiv.textContent = 'Incorrect current PIN!';
            messageDiv.classList.add('error');
            return;
        }
        
        if (newPin.length < 4) {
            messageDiv.textContent = 'PIN must be at least 4 digits!';
            messageDiv.classList.add('error');
            return;
        }
        
        if (newPin !== confirmPin) {
            messageDiv.textContent = 'New PINs do not match!';
            messageDiv.classList.add('error');
            return;
        }
        
        accounts[currentAccount].pin = newPin;
        saveAccounts();
        
        messageDiv.textContent = 'PIN changed successfully!';
        messageDiv.classList.add('success');
        
        document.getElementById('oldPin').value = '';
        document.getElementById('newPin').value = '';
        document.getElementById('confirmPin').value = '';
    }
}

// Load account info
function loadAccountInfo() {
    if (currentAccount && accounts[currentAccount]) {
        const account = accounts[currentAccount];
        document.getElementById('infoAccountNumber').textContent = currentAccount;
        document.getElementById('infoName').textContent = account.name;
        document.getElementById('infoBalance').textContent = `₹${account.balance.toFixed(2)}`;
        document.getElementById('infoTransactions').textContent = account.transactions.length;
    }
}

// Handle registration
function handleRegistration() {
    const name = document.getElementById('regName').value.trim();
    const pin = document.getElementById('regPin').value.trim();
    const confirmPin = document.getElementById('regConfirmPin').value.trim();
    const initialBalance = parseFloat(document.getElementById('regInitialBalance').value) || 0;
    const messageDiv = document.getElementById('registerMessage');
    
    clearMessages();
    
    // Validation
    if (!name) {
        messageDiv.textContent = 'Please enter your name';
        messageDiv.classList.add('error');
        return;
    }
    
    if (!pin || pin.length < 4 || pin.length > 6) {
        messageDiv.textContent = 'PIN must be between 4 and 6 digits';
        messageDiv.classList.add('error');
        return;
    }
    
    if (!/^\d+$/.test(pin)) {
        messageDiv.textContent = 'PIN must contain only digits';
        messageDiv.classList.add('error');
        return;
    }
    
    if (pin !== confirmPin) {
        messageDiv.textContent = 'PINs do not match!';
        messageDiv.classList.add('error');
        return;
    }
    
    if (initialBalance < 0) {
        messageDiv.textContent = 'Initial balance cannot be negative';
        messageDiv.classList.add('error');
        return;
    }
    
    // Generate 12-digit account number
    const accountNumber = generateAccountNumber();
    
    // Create new account
    accounts[accountNumber] = {
        name: name,
        pin: pin,
        balance: initialBalance,
        transactions: []
    };
    
    // Add initial deposit transaction if amount > 0
    if (initialBalance > 0) {
        addTransaction(accountNumber, 'DEPOSIT', initialBalance, `Initial deposit of ₹${initialBalance.toFixed(2)}`);
    }
    
    saveAccounts();
    
    // Show success screen with account details
    document.getElementById('successAccountNumber').textContent = accountNumber;
    document.getElementById('successName').textContent = name;
    document.getElementById('successBalance').textContent = `₹${initialBalance.toFixed(2)}`;
    
    // Clear form
    document.getElementById('regName').value = '';
    document.getElementById('regPin').value = '';
    document.getElementById('regConfirmPin').value = '';
    document.getElementById('regInitialBalance').value = '0';
    
    // Show success screen
    showScreen('registrationSuccessScreen');
}

// Go to login after registration
function goToLoginAfterRegistration() {
    showScreen('loginScreen');
    // Pre-fill account number in login (optional, can be removed if not needed)
    // document.getElementById('accountNumber').value = document.getElementById('successAccountNumber').textContent;
}

// Allow Enter key to submit forms
document.addEventListener('DOMContentLoaded', function() {
    // Login form
    document.getElementById('pin').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleLogin();
        }
    });
    
    // Deposit form
    document.getElementById('depositAmount').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleDeposit();
        }
    });
    
    // Withdraw form
    document.getElementById('withdrawAmount').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleWithdraw();
        }
    });
    
    // Transfer form
    document.getElementById('transferAmount').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleTransfer();
        }
    });
    
    // Change PIN form
    document.getElementById('confirmPin').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleChangePin();
        }
    });
    
    // Registration form
    document.getElementById('regConfirmPin').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleRegistration();
        }
    });
    
    document.getElementById('regInitialBalance').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleRegistration();
        }
    });
    
    // Registration name field
    document.getElementById('regName').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('regPin').focus();
        }
    });
    
    // Registration PIN field
    document.getElementById('regPin').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('regConfirmPin').focus();
        }
    });
});

// Initialize on page load
loadAccounts();


