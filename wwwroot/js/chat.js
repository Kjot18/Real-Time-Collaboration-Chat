const connection = new signalR.HubConnectionBuilder()
    .withUrl("/chathub")
    .withAutomaticReconnect()
    .build();

let currentUsername = '';
let typingTimeout = null;
const TYPING_TIMEOUT = 3000; // 3 seconds

// DOM elements
const loginModal = document.getElementById('login-modal');
const usernameInput = document.getElementById('username-input');
const joinButton = document.getElementById('join-button');
const messageInput = document.getElementById('message-input');
const sendButton = document.getElementById('send-button');
const messagesContainer = document.getElementById('messages-container');
const userList = document.getElementById('user-list');
const userCount = document.getElementById('user-count');
const statusIndicator = document.getElementById('status-indicator');
const usernameDisplay = document.getElementById('username-display');
const typingIndicator = document.getElementById('typing-indicator');

// Join chat handler
joinButton.addEventListener('click', joinChat);
usernameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        joinChat();
    }
});

function joinChat() {
    const username = usernameInput.value.trim();
    if (!username) {
        alert('Please enter a username');
        return;
    }

    currentUsername = username;
    connection.start()
        .then(() => {
            connection.invoke('JoinChat', username)
                .then(() => {
                    loginModal.classList.add('hidden');
                    messageInput.disabled = false;
                    sendButton.disabled = false;
                    statusIndicator.classList.remove('status-offline');
                    statusIndicator.classList.add('status-online');
                    usernameDisplay.textContent = username;
                    messageInput.focus();
                })
                .catch(err => {
                    console.error('Error joining chat:', err);
                    alert('Failed to join chat. Please try again.');
                });
        })
        .catch(err => {
            console.error('Connection error:', err);
            alert('Failed to connect to chat server. Please try again.');
        });
}

// Send message handler
sendButton.addEventListener('click', sendMessage);
messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

function sendMessage() {
    const message = messageInput.value.trim();
    if (!message || !currentUsername) return;

    connection.invoke('SendMessage', currentUsername, message)
        .catch(err => {
            console.error('Error sending message:', err);
        });

    messageInput.value = '';
    stopTyping();
}

// Typing indicator handlers
messageInput.addEventListener('input', () => {
    if (!currentUsername) return;
    
    connection.invoke('SendTypingIndicator', currentUsername, true)
        .catch(err => console.error('Error sending typing indicator:', err));

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
        stopTyping();
    }, TYPING_TIMEOUT);
});

function stopTyping() {
    if (!currentUsername) return;
    
    connection.invoke('SendTypingIndicator', currentUsername, false)
        .catch(err => console.error('Error stopping typing indicator:', err));
}

// SignalR event handlers
connection.on('ReceiveMessage', (message) => {
    addMessage(message.username, message.message, message.timestamp, message.username === currentUsername);
});

connection.on('ReceiveMessageHistory', (messages) => {
    messages.forEach(msg => {
        addMessage(msg.username, msg.message, msg.timestamp, msg.username === currentUsername);
    });
});

connection.on('UserConnected', (username) => {
    if (username !== currentUsername) {
        addSystemMessage(`${username} joined the chat`);
    }
});

connection.on('UserDisconnected', (username) => {
    if (username !== currentUsername) {
        addSystemMessage(`${username} left the chat`);
    }
});

connection.on('UpdateUserList', (users) => {
    updateUserList(users);
});

connection.on('UserTyping', (username, isTyping) => {
    if (username === currentUsername) return;
    
    if (isTyping) {
        typingIndicator.textContent = `${username} is typing...`;
        typingIndicator.classList.add('active');
    } else {
        typingIndicator.textContent = '';
        typingIndicator.classList.remove('active');
    }
});

connection.onreconnecting(() => {
    statusIndicator.classList.remove('status-online');
    statusIndicator.classList.add('status-offline');
    usernameDisplay.textContent = 'Reconnecting...';
});

connection.onreconnected(() => {
    statusIndicator.classList.remove('status-offline');
    statusIndicator.classList.add('status-online');
    usernameDisplay.textContent = currentUsername;
    if (currentUsername) {
        connection.invoke('JoinChat', currentUsername);
    }
});

connection.onclose(() => {
    statusIndicator.classList.remove('status-online');
    statusIndicator.classList.add('status-offline');
    usernameDisplay.textContent = 'Disconnected';
});

// UI helper functions
function addMessage(username, message, timestamp, isOwn) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isOwn ? 'own-message' : 'other-message'}`;

    const messageHeader = document.createElement('div');
    messageHeader.className = 'message-header';

    const usernameSpan = document.createElement('span');
    usernameSpan.className = 'message-username';
    usernameSpan.textContent = username;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = formatTime(timestamp);

    messageHeader.appendChild(usernameSpan);
    messageHeader.appendChild(timeSpan);

    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = message;

    messageDiv.appendChild(messageHeader);
    messageDiv.appendChild(messageContent);

    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function addSystemMessage(message) {
    const systemDiv = document.createElement('div');
    systemDiv.style.textAlign = 'center';
    systemDiv.style.color = '#6c757d';
    systemDiv.style.fontSize = '12px';
    systemDiv.style.fontStyle = 'italic';
    systemDiv.style.margin = '10px 0';
    systemDiv.textContent = message;

    messagesContainer.appendChild(systemDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function updateUserList(users) {
    userList.innerHTML = '';
    userCount.textContent = users.length;

    users.forEach(username => {
        const li = document.createElement('li');
        li.textContent = username;
        if (username === currentUsername) {
            li.style.fontWeight = 'bold';
            li.style.color = '#667eea';
        }
        userList.appendChild(li);
    });
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    if (diff < 60000) { // Less than 1 minute
        return 'just now';
    } else if (diff < 3600000) { // Less than 1 hour
        const minutes = Math.floor(diff / 60000);
        return `${minutes}m ago`;
    } else {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
}

