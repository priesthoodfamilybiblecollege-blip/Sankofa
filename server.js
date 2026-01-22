// server.js - COMPLETE WORKING VERSION WITH ALL HTML CONNECTIONS
console.log("🚀 Starting Sankofa Circle Server...");

// Import dependencies
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

// Create app and server
const app = express();
const server = http.createServer(app);

// Middleware
app.use(express.static('.'));
app.use(express.json());
// Add CSP headers - place this AFTER express.static but BEFORE your routes
app.use(express.static('.'));
app.use(express.json());

// ADD THIS LINE:
app.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', "default-src 'self' 'unsafe-inline' 'unsafe-eval' *; connect-src 'self' ws://localhost:3000 wss://localhost:3000 http://localhost:3000;");
    next();
});
// ==================== ALL HTML ROUTES ====================

// Main pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'user-app.html'));
});
app.get('/app', (req, res) => res.redirect('/'));

app.get('/listener', (req, res) => {
    res.sendFile(path.join(__dirname, 'listener.html'));
});

app.get('/listener-choice', (req, res) => {
    res.sendFile(path.join(__dirname, 'listener-choice.html'));
});

app.get('/listener-login', (req, res) => {
    res.sendFile(path.join(__dirname, 'listener-login.html'));
});

app.get('/become-listener', (req, res) => {
    res.sendFile(path.join(__dirname, 'become-listener.html'));
});

// Info pages
app.get('/about', (req, res) => {
    res.sendFile(path.join(__dirname, 'about.html'));
});

app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'contact.html'));
});

app.get('/privacy', (req, res) => {
    res.sendFile(path.join(__dirname, 'privacy.html'));
});

app.get('/terms', (req, res) => {
    res.sendFile(path.join(__dirname, 'terms.html'));
});

app.get('/safety', (req, res) => {
    res.sendFile(path.join(__dirname, 'safety.html'));
});

// Additional pages you might have
app.get('/resources', (req, res) => {
    res.sendFile(path.join(__dirname, 'resources.html'));
});

app.get('/faq', (req, res) => {
    res.sendFile(path.join(__dirname, 'faq.html'));
});

app.get('/support', (req, res) => {
    res.sendFile(path.join(__dirname, 'support.html'));
});

app.get('/community', (req, res) => {
    res.sendFile(path.join(__dirname, 'community.html'));
});

// ==================== SOCKET.IO SETUP ====================

const io = new Server(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true
    },
    transports: ['websocket', 'polling']
});

console.log("✅ Socket.io initialized");

// ==================== SOCKET.IO EVENT HANDLERS ====================

// Store active data
const sessions = {};
const listeners = {};
const activeUsers = {};

io.on('connection', (socket) => {
    console.log(`✅ Client connected: ${socket.id}`);
    
    // Send immediate welcome
    socket.emit('connected', {
        id: socket.id,
        message: 'Connected to Sankofa Circle',
        timestamp: Date.now(),
        status: 'online'
    });
    
    // ========== USER EVENTS ==========
    
    // User requests a listener (FROM user-app.html)
    socket.on('request-listener', (data) => {
        console.log(`📨 User ${socket.id.substring(0, 8)} requesting listener:`, data.category);
        
        const sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        // Store session
        sessions[sessionId] = {
            id: sessionId,
            userId: socket.id,
            userSocket: socket,
            category: data.category,
            message: data.message || '',
            status: 'waiting',
            createdAt: Date.now(),
            preferences: data.preferences || {}
        };
        
        // Store user
        activeUsers[socket.id] = {
            id: socket.id,
            sessionId: sessionId,
            type: 'user',
            connectedAt: Date.now()
        };
        
        // Notify user
        socket.emit('request-received', {
            sessionId,
            message: 'Looking for available listeners...',
            status: 'searching',
            queuePosition: Object.keys(sessions).length
        });
        
        // Broadcast to ALL listeners
        broadcastToListeners('session-request', {
            sessionId,
            userId: socket.id,
            category: data.category,
            message: data.message || '',
            timestamp: Date.now(),
            urgency: data.urgency || 'normal'
        });
        
        console.log(`📢 Session request sent to listeners: ${sessionId}`);
    });
    
    // ========== LISTENER EVENTS (FROM listener.html) ==========
    
    // Listener registers as available
    socket.on('register-listener', (data) => {
        console.log(`👂 Listener registered: ${socket.id.substring(0, 8)} - ${data.name || 'Anonymous'}`);
        
        listeners[socket.id] = {
            id: socket.id,
            socket: socket,
            name: data.name || 'Compassionate Listener',
            pronouns: data.pronouns || 'They/Them',
            categories: data.categories || ['general'],
            isFaithBased: data.isFaithBased || false,
            available: true,
            rating: data.rating || 4.8,
            sessionsCompleted: 0,
            joinedAt: Date.now(),
            lastActive: Date.now()
        };
        
        // Store listener
        activeUsers[socket.id] = {
            id: socket.id,
            type: 'listener',
            name: data.name || 'Compassionate Listener',
            connectedAt: Date.now(),
            available: true
        };
        
        socket.emit('listener-registered', {
            success: true,
            listenerId: socket.id,
            message: 'You are now available to receive requests'
        });
        
        // Update stats for all clients
        broadcastStats();
    });
    
    // Listener accepts a session
    socket.on('accept-session', (data) => {
        console.log(`✅ Listener ${socket.id.substring(0, 8)} accepts session: ${data.sessionId}`);
        
        const session = sessions[data.sessionId];
        const listener = listeners[socket.id];
        
        if (session && listener) {
            // Update session
            session.status = 'active';
            session.listenerId = socket.id;
            session.listenerSocket = socket;
            session.listenerName = listener.name;
            session.startedAt = Date.now();
            
            // Update listener
            listener.available = false;
            listener.currentSession = data.sessionId;
            
            // Notify USER
            if (session.userSocket) {
                session.userSocket.emit('session-started', {
                    sessionId: session.id,
                    listenerId: listener.id,
                    listenerName: listener.name,
                    listenerPronouns: listener.pronouns,
                    category: session.category,
                    message: 'Your session has started. Please be respectful and kind.'
                });
            }
            
            // Notify LISTENER
            socket.emit('session-confirmed', {
                sessionId: session.id,
                userId: session.userId,
                category: session.category,
                userMessage: session.message,
                userName: 'Anonymous User'
            });
            
            // Join both to a room
            socket.join(`session:${session.id}`);
            if (session.userSocket) {
                session.userSocket.join(`session:${session.id}`);
            }
            
            console.log(`🎉 Session ${session.id} started with listener ${listener.name}`);
            
            // Update stats
            broadcastStats();
        }
    });
    
    // Listener declines session
    socket.on('decline-session', (data) => {
        console.log(`❌ Listener ${socket.id.substring(0, 8)} declines session: ${data.sessionId}`);
        
        const listener = listeners[socket.id];
        if (listener) {
            listener.available = true;
            
            // Find another listener for this session
            const session = sessions[data.sessionId];
            if (session && session.status === 'waiting') {
                setTimeout(() => {
                    broadcastToListeners('session-request', {
                        sessionId: session.id,
                        userId: session.userId,
                        category: session.category,
                        message: session.message,
                        timestamp: Date.now()
                    });
                }, 1000);
            }
        }
    });
    
    // ========== CHAT MESSAGES ==========
    
    socket.on('send-message', (data) => {
        const { sessionId, message } = data;
        const session = sessions[sessionId];
        
        if (!session) return;
        
        const isListener = socket.id === session.listenerId;
        const senderType = isListener ? 'listener' : 'user';
        
        console.log(`💬 ${senderType} message in ${sessionId}: ${message.substring(0, 50)}...`);
        
        // Send to other participant
        const recipientId = isListener ? session.userId : session.listenerId;
        const recipientSocket = isListener ? session.userSocket : session.listenerSocket;
        
        if (recipientSocket) {
            recipientSocket.emit('chat-message', {
                sessionId,
                message,
                senderId: socket.id,
                senderType,
                timestamp: Date.now()
            });
        }
        
        // Also send to self for UI update
        socket.emit('chat-message', {
            sessionId,
            message,
            senderId: socket.id,
            senderType,
            timestamp: Date.now()
        });
    });
    
    // ========== SESSION MANAGEMENT ==========
    
    socket.on('end-session', (data) => {
        const { sessionId, reason } = data;
        const session = sessions[sessionId];
        
        if (session) {
            console.log(`🛑 Ending session ${sessionId}: ${reason}`);
            
            // Notify both parties
            if (session.userSocket) {
                session.userSocket.emit('session-ended', {
                    sessionId,
                    reason: reason || 'Session ended',
                    endedAt: Date.now()
                });
            }
            
            if (session.listenerSocket) {
                session.listenerSocket.emit('session-ended', {
                    sessionId,
                    reason: reason || 'Session ended',
                    endedAt: Date.now()
                });
                
                // Make listener available again
                const listener = listeners[session.listenerId];
                if (listener) {
                    listener.available = true;
                    listener.sessionsCompleted += 1;
                    listener.lastActive = Date.now();
                    delete listener.currentSession;
                }
            }
            
            // Clean up
            delete sessions[sessionId];
            
            // Update stats
            broadcastStats();
        }
    });
    
    // ========== DISCONNECT ==========
    
    socket.on('disconnect', () => {
        console.log(`❌ Client disconnected: ${socket.id.substring(0, 8)}`);
        
        // Handle listener disconnect
        const listener = listeners[socket.id];
        if (listener) {
            if (listener.currentSession) {
                const session = sessions[listener.currentSession];
                if (session && session.userSocket) {
                    session.userSocket.emit('session-ended', {
                        sessionId: session.id,
                        reason: 'Listener disconnected',
                        endedAt: Date.now()
                    });
                }
                delete sessions[listener.currentSession];
            }
            delete listeners[socket.id];
        }
        
        // Handle user disconnect
        const user = activeUsers[socket.id];
        if (user && user.sessionId) {
            const session = sessions[user.sessionId];
            if (session) {
                if (session.listenerSocket) {
                    session.listenerSocket.emit('session-ended', {
                        sessionId: session.id,
                        reason: 'User disconnected',
                        endedAt: Date.now()
                    });
                }
                delete sessions[user.sessionId];
            }
        }
        
        delete activeUsers[socket.id];
        
        // Update stats
        broadcastStats();
    });
    
    // ========== TEST/DEBUG EVENTS ==========
    
    socket.on('ping', () => {
        socket.emit('pong', { timestamp: Date.now() });
    });
    
    socket.on('get-stats', () => {
        socket.emit('stats', getCurrentStats());
    });
});

// ==================== HELPER FUNCTIONS ====================

function broadcastToListeners(event, data) {
    Object.values(listeners).forEach(listener => {
        if (listener.available) {
            listener.socket.emit(event, data);
        }
    });
}

function broadcastStats() {
    const stats = getCurrentStats();
    io.emit('stats-update', stats);
}

function getCurrentStats() {
    const waitingSessions = Object.values(sessions).filter(s => s.status === 'waiting').length;
    const activeSessions = Object.values(sessions).filter(s => s.status === 'active').length;
    const availableListeners = Object.values(listeners).filter(l => l.available).length;
    const totalListeners = Object.keys(listeners).length;
    const totalUsers = Object.keys(activeUsers).filter(id => !listeners[id]).length;
    
    return {
        waitingSessions,
        activeSessions,
        availableListeners,
        totalListeners,
        totalUsers,
        timestamp: Date.now()
    };
}

// ==================== API ROUTES ====================

app.get('/api/stats', (req, res) => {
    res.json(getCurrentStats());
});

app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        server: 'Sankofa Circle',
        version: '2.0.0',
        uptime: process.uptime(),
        timestamp: Date.now(),
        connections: io.engine.clientsCount
    });
});

// ==================== ERROR HANDLING ====================

// 404 handler
app.use((req, res) => {
    console.log(`❓ 404: ${req.method} ${req.url}`);
    res.status(404).json({ error: 'Page not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('🔥 Server error:', err);
    res.status(500).json({ error: 'Internal server error' });
});

// ==================== START SERVER ====================

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('🌟 SANKOFA CIRCLE 2026 - EMOTIONAL SUPPORT PLATFORM');
    console.log(`📍 Server running on port ${PORT}`);
    console.log('='.repeat(60));
    console.log(`👤 User Portal: http://localhost:${PORT}`);
    console.log(`👂 Listener Dashboard: http://localhost:${PORT}/listener`);
    console.log(`📝 Become a Listener: http://localhost:${PORT}/become-listener`);
    console.log(`ℹ️  About: http://localhost:${PORT}/about`);
    console.log(`📞 Contact: http://localhost:${PORT}/contact`);
    console.log('='.repeat(60));
    console.log('\n✅ Ready to connect!');
});

// Handle server errors
server.on('error', (error) => {
    console.error('❌ Server error:', error);
    if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use!`);
        console.error('Run: taskkill /F /IM node.exe');
    }
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});