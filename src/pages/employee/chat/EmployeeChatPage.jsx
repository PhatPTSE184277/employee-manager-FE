import { useEffect, useState, useRef } from "react";
import { IoSendOutline, IoPeopleOutline, IoPersonOutline } from "react-icons/io5";
import EmployeeLayout from "../../../layouts/employee/EmployeeLayout";
import api from "../../../config/axios";
import { toast } from "react-toastify";
import { io } from "socket.io-client";

function EmployeeChatPage() {
    const [owner, setOwner] = useState(null);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [socket, setSocket] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [isTyping, setIsTyping] = useState(false);
    const [typingUsers, setTypingUsers] = useState([]);

    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    useEffect(() => {
        const token = localStorage.getItem('token')?.replaceAll('"', '');
        if (token) {
            const socketInstance = io('https://localhost:8080', {
                auth: { token },
                transports: ['websocket'],
                withCredentials: true
            });
            socketInstance.on('connect', () => {
                console.log('Connected to chat server');
                setSocket(socketInstance);
            });

            socketInstance.on('connect_error', (error) => {
                console.error('Socket connection error:', error);
                toast.error('Failed to connect to chat server');
            });

            socketInstance.on('online-users', (users) => {
                console.log('Online users:', users);
                setOnlineUsers(users);
            });

            socketInstance.on('user-online', (user) => {
                console.log('User online:', user);
                setOnlineUsers(prev => [...prev.filter(u => u.userId !== user.userId), user]);
            });

            socketInstance.on('user-offline', (userId) => {
                console.log('User offline:', userId);
                setOnlineUsers(prev => prev.filter(u => u.userId !== userId));
            });

            socketInstance.on('new-message', (message) => {
                console.log('New message received:', message);
                setMessages(prev => [...prev, message]);
                scrollToBottom();
            });

            socketInstance.on('typing', ({ userId, userName, isTyping }) => {
                console.log('Typing event:', { userId, userName, isTyping });
                if (isTyping) {
                    setTypingUsers(prev => [...prev.filter(u => u.userId !== userId), { userId, userName }]);
                } else {
                    setTypingUsers(prev => prev.filter(u => u.userId !== userId));
                }
            });

            return () => {
                socketInstance.disconnect();
            };
        }
    }, []);

    useEffect(() => {
        initializeChat();
    }, []);

    const initializeChat = async () => {
        try {
            setLoading(true);
            console.log('Initializing employee chat...');

            const response = await api.get('/chat/rooms');
            console.log('Chat rooms response:', response.data);

            let rooms = [];
            if (response.data && response.data.success) {
                rooms = response.data.data || [];
            }

            if (rooms.length > 0) {
                const room = rooms[0];
                setOwner({
                    id: room.ownerId,
                    name: room.ownerName,
                    email: 'manager@company.com'
                });
                setSelectedRoom(room);
                await fetchMessages(room.id);

                if (socket) {
                    joinSocketRoom(room.id);
                }
            } else {
                await createChatWithOwner();
            }
        } catch (error) {
            console.error("Error initializing chat:", error);
            toast.error("Unable to load chat. Please refresh the page.");
        } finally {
            setLoading(false);
        }
    };
    const createChatWithOwner = async () => {
        try {
            console.log('Creating chat room with manager...');

            const response = await api.post('/chat/rooms', {});

            console.log('Chat room creation response:', response.data);

            if (response.data && response.data.success) {
                const room = response.data.data;
                setOwner({
                    id: room.ownerId,
                    name: room.ownerName,
                    email: 'manager@company.com'
                });
                setSelectedRoom(room);
                await fetchMessages(room.id);

                if (socket) {
                    joinSocketRoom(room.id);
                }
            }
        } catch (error) {
            console.error("Error creating chat with owner:", error);
            toast.error("Unable to connect with manager. Please contact support.");
        }
    };

    const joinSocketRoom = (roomId) => {
        if (socket && roomId) {
            console.log('Joining socket room:', roomId);
            socket.emit('join-chat-room', { roomId });

            markMessagesAsRead();
        }
    };

    const fetchMessages = async (roomId) => {
        try {
            const response = await api.get(`/chat/rooms/${roomId}/messages`);
            console.log('Messages response:', response.data);

            if (response.data && response.data.success) {
                setMessages(response.data.data.messages || []);
            }
            scrollToBottom();
        } catch (error) {
            console.error("Error fetching messages:", error);
            toast.error("Failed to load messages");
        }
    };

    useEffect(() => {
        if (socket && selectedRoom) {
            joinSocketRoom(selectedRoom.id);
        }
    }, [socket, selectedRoom]);

    const markMessagesAsRead = async () => {
        if (!selectedRoom) return;

        try {
            await api.patch(`/chat/rooms/${selectedRoom.id}/read`);
        } catch (error) {
            console.error('Error marking messages as read:', error);
        }
    };

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedRoom || !socket) return;

        const messageText = newMessage.trim();
        setNewMessage("");

        try {
            console.log('Sending message:', { roomId: selectedRoom.id, message: messageText });
            socket.emit('send-message', {
                roomId: selectedRoom.id,
                message: messageText
            });
        } catch (error) {
            console.error("Error sending message:", error);
            toast.error("Failed to send message");
        }
    };

    const handleTyping = () => {
        if (!socket || !selectedRoom) return;

        if (!isTyping) {
            setIsTyping(true);
            socket.emit('typing', { roomId: selectedRoom.id, isTyping: true });
        }

        clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            setIsTyping(false);
            socket.emit('typing', { roomId: selectedRoom.id, isTyping: false });
        }, 1000);
    };

    const isOwnerOnline = () => {
        return owner && onlineUsers.some(user => user.userId === owner.id);
    };

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatDate = (timestamp) => {
        const date = new Date(timestamp);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        }
    };

    return (
        <EmployeeLayout>
            <div className="h-[calc(100vh-6rem)] flex gap-4">
                <div className="w-80 glass-card p-4 rounded-xl flex flex-col">
                    <div className="mb-4">
                        <h2 className="text-xl font-semibold text-white mb-2">Chat with Manager</h2>
                    </div>

                    <div className="space-y-2">
                        {owner ? (
                            <div className="p-4 rounded-lg bg-purple-500/30 border border-purple-400/50">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                                            {owner.name.charAt(0).toUpperCase()}
                                        </div>
                                        {isOwnerOnline() && (
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-dark-900 rounded-full"></div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <IoPersonOutline className="text-white/60 text-sm" />
                                            <span className="text-white/60 text-xs uppercase tracking-wide">Manager</span>
                                        </div>
                                        <p className="text-white font-semibold text-lg">{owner.name}</p>
                                        <p className="text-white/60 text-sm">{owner.email}</p>
                                        <p className="text-white/50 text-xs mt-1">
                                            {isOwnerOnline() ? '🟢 Online' : '⚫ Offline'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-white/50 py-8">
                                <IoPeopleOutline className="mx-auto text-4xl mb-2" />
                                <p>Loading manager info...</p>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 p-3 bg-white/5 rounded-lg">
                        <h3 className="text-white/70 text-sm font-medium mb-2">Chat Guidelines</h3>
                        <ul className="text-white/50 text-xs space-y-1">
                            <li>• Be respectful and professional</li>
                            <li>• Use clear and concise messages</li>
                            <li>• Report any technical issues promptly</li>
                        </ul>
                    </div>
                </div>

                <div className="flex-1 glass-card rounded-xl flex flex-col">
                    {selectedRoom && owner ? (
                        <>
                            <div className="p-4 border-b border-white/20">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                                            {owner.name.charAt(0).toUpperCase()}
                                        </div>
                                        {isOwnerOnline() && (
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-dark-900 rounded-full"></div>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-white font-semibold">{owner.name}</h3>
                                        <p className="text-white/60 text-sm">
                                            {isOwnerOnline() ? 'Online' : 'Offline'} • Manager
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {loading ? (
                                    <div className="flex justify-center items-center h-full">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-400"></div>
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="flex items-center justify-center h-full">
                                        <div className="text-center">
                                            <IoPeopleOutline className="mx-auto text-4xl text-white/30 mb-2" />
                                            <p className="text-white/60">No messages yet</p>
                                            <p className="text-white/40 text-sm">Start a conversation with your manager!</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {messages.map((message, index) => {
                                            const isEmployee = message.senderRole === 'employee';
                                            const showDate = index === 0 ||
                                                formatDate(message.timestamp) !== formatDate(messages[index - 1].timestamp);

                                            return (
                                                <div key={message.id || index}>
                                                    {showDate && (
                                                        <div className="flex justify-center my-4">
                                                            <span className="bg-white/10 text-white/70 text-xs px-3 py-1 rounded-full">
                                                                {formatDate(message.timestamp)}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <div className={`flex ${isEmployee ? 'justify-end' : 'justify-start'}`}>
                                                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${isEmployee
                                                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'
                                                            : 'bg-white/10 text-white'
                                                            }`}>
                                                            <p className="text-sm">{message.message}</p>
                                                            <p className={`text-xs mt-1 ${isEmployee ? 'text-white/70' : 'text-white/50'
                                                                }`}>
                                                                {formatTime(message.timestamp)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {typingUsers.length > 0 && (
                                            <div className="flex justify-start">
                                                <div className="bg-white/10 text-white/70 px-4 py-2 rounded-lg">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex gap-1">
                                                            <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce"></div>
                                                            <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                                            <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                                        </div>
                                                        <span className="text-xs">
                                                            {typingUsers[0].userName} is typing...
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        <div ref={messagesEndRef} />
                                    </>
                                )}
                            </div>

                            <div className="p-4 border-t border-white/20">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={newMessage}
                                        onChange={(e) => {
                                            setNewMessage(e.target.value);
                                            handleTyping();
                                        }}
                                        onKeyPress={(e) => {
                                            if (e.key === 'Enter') {
                                                handleSendMessage();
                                            }
                                        }}
                                        placeholder="Type a message to your manager..."
                                        className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-blue-400"
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        disabled={!newMessage.trim()}
                                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                    >
                                        <IoSendOutline />
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        /* Loading State */
                        <div className="flex-1 flex items-center justify-center">
                            <div className="text-center">
                                <IoPeopleOutline className="mx-auto text-6xl text-white/30 mb-4" />
                                <h3 className="text-xl font-semibold text-white mb-2">
                                    {loading ? 'Loading Chat' : 'Chat Unavailable'}
                                </h3>
                                <p className="text-white/60">
                                    {loading ? 'Connecting you with your manager...' : 'Unable to connect with manager'}
                                </p>
                                {!loading && (
                                    <button
                                        onClick={initializeChat}
                                        className="mt-4 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:scale-105 transition-all duration-300"
                                    >
                                        Retry Connection
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </EmployeeLayout>
    );
}

export default EmployeeChatPage;