import { useEffect, useState, useRef } from "react";
import { IoSearchOutline, IoSendOutline, IoPeopleOutline } from "react-icons/io5";
import OwnerLayout from "../../../layouts/owner/OwnerLayout";
import api from "../../../config/axios";
import { toast } from "react-toastify";
import { io } from "socket.io-client";

function OwnerChatPage() {
    const [employees, setEmployees] = useState([]);
    const [chatRooms, setChatRooms] = useState([]);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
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
            const socketInstance = io(import.meta.env.VITE_API_URL || 'https://localhost:8080', {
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
                fetchChatRooms();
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

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/owner/employees?pageSize=100');
            console.log('Employees response:', response.data);

            if (response.data && response.data.data) {
                setEmployees(response.data.data || []);
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
            toast.error("Failed to fetch employees");
        }
    };

    const fetchChatRooms = async () => {
        try {
            const response = await api.get('/chat/rooms');
            console.log('Chat rooms response:', response.data);

            if (response.data) {
                if (response.data.success) {
                    setChatRooms(response.data.data || []);
                } else {
                    setChatRooms(response.data.data || response.data || []);
                }
            }
        } catch (error) {
            console.error("Error fetching chat rooms:", error);
        }
    };

    const fetchMessages = async (roomId) => {
        try {
            setLoading(true);
            const response = await api.get(`/chat/rooms/${roomId}/messages`);
            console.log('Messages response:', response.data);

            if (response.data) {
                if (response.data.success && response.data.data) {
                    setMessages(response.data.data.messages || []);
                } else if (response.data.data) {
                    setMessages(response.data.data.messages || response.data.data || []);
                } else if (response.data.messages) {
                    setMessages(response.data.messages || []);
                }
            }
            scrollToBottom();
        } catch (error) {
            console.error("Error fetching messages:", error);
            toast.error("Failed to load messages");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
        fetchChatRooms();
    }, []);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    const handleSelectEmployee = async (employee) => {
        try {
            const userString = localStorage.getItem('user');
            const tokenString = localStorage.getItem('token');

            let ownerId = null;

            if (userString) {
                try {
                    const user = JSON.parse(userString);
                    ownerId = user?.id;
                } catch (e) {
                    console.error('Error parsing user:', e);
                }
            }

            if (!ownerId && tokenString) {
                try {
                    const token = tokenString.replaceAll('"', '');
                    const base64Url = token.split('.')[1];
                    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
                        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                    }).join(''));

                    const tokenData = JSON.parse(jsonPayload);
                    ownerId = tokenData.userId;
                } catch (e) {
                    console.error('Error decoding token:', e);
                }
            }

            if (!ownerId) {
                toast.error("User not found. Please login again.");
                return;
            }

            console.log('Creating chat room for:', { ownerId, employeeId: employee.id });

            const response = await api.post('/chat/rooms', {
                ownerId,
                employeeId: employee.id
            });

            console.log('Chat room response:', response.data);

            let room = null;
            if (response.data) {
                if (response.data.success) {
                    room = response.data.data;
                } else if (response.data.data) {
                    room = response.data.data;
                } else {
                    room = response.data;
                }
            }

            if (room) {
                setSelectedRoom(room);
                await fetchMessages(room.id);

                if (socket) {
                    console.log('Joining socket room:', room.id);
                    socket.emit('join-chat-room', { roomId: room.id });
                }

                try {
                    await api.patch(`/chat/rooms/${room.id}/read`);
                    fetchChatRooms();
                } catch (readError) {
                    console.error('Error marking messages as read:', readError);
                }
            }
        } catch (error) {
            console.error("Error selecting employee:", error);
            toast.error("Failed to open chat");
        }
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

    const filteredEmployees = employees.filter(employee =>
        employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        employee.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const isEmployeeOnline = (employeeId) => {
        return onlineUsers.some(user => user.userId === employeeId);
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
        <OwnerLayout>
            <div className="h-[calc(100vh-6rem)] flex gap-4">
                <div className="w-80 glass-card p-4 rounded-xl flex flex-col">
                    <div className="relative mb-4">
                        <IoSearchOutline className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/50" />
                        <input
                            type="text"
                            placeholder="Search employees..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-purple-400"
                        />
                    </div>

                    <div className="flex mb-4 bg-white/10 rounded-lg p-1">
                        <button className="flex-1 py-2 text-sm font-medium text-white bg-purple-500/50 rounded-md transition-colors">
                            <IoPeopleOutline className="inline mr-1" />
                            Employees ({employees.length})
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-2">
                        {filteredEmployees.length === 0 ? (
                            <div className="text-center text-white/50 py-8">
                                <IoPeopleOutline className="mx-auto text-4xl mb-2" />
                                <p>No employees found</p>
                            </div>
                        ) : (
                            filteredEmployees.map((employee) => {
                                const chatRoom = chatRooms.find(room => room.employeeId === employee.id);
                                return (
                                    <div
                                        key={employee.id}
                                        onClick={() => handleSelectEmployee(employee)}
                                        className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${selectedRoom?.employeeId === employee.id
                                            ? 'bg-purple-500/30 border border-purple-400/50'
                                            : 'bg-white/5 hover:bg-white/10'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="relative">
                                                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                                                    {employee.name.charAt(0).toUpperCase()}
                                                </div>
                                                {isEmployeeOnline(employee.id) && (
                                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-dark-900 rounded-full"></div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-white font-medium truncate">{employee.name}</p>
                                                    {chatRoom?.unreadCount > 0 && (
                                                        <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                                                            {chatRoom.unreadCount}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-white/60 text-sm truncate">{employee.email}</p>
                                                {chatRoom?.lastMessage && (
                                                    <p className="text-white/50 text-xs truncate mt-1">
                                                        {chatRoom.lastMessage}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                <div className="flex-1 glass-card rounded-xl flex flex-col">
                    {selectedRoom ? (
                        <>
                            <div className="p-4 border-b border-white/20">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold">
                                            {selectedRoom.employeeName?.charAt(0).toUpperCase()}
                                        </div>
                                        {isEmployeeOnline(selectedRoom.employeeId) && (
                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-dark-900 rounded-full"></div>
                                        )}
                                    </div>
                                    <div>
                                        <h3 className="text-white font-semibold">{selectedRoom.employeeName}</h3>
                                        <p className="text-white/60 text-sm">
                                            {isEmployeeOnline(selectedRoom.employeeId) ? 'Online' : 'Offline'}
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
                                            <p className="text-white/40 text-sm">Start a conversation!</p>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {messages.map((message, index) => {
                                            const isOwner = message.senderRole === 'owner';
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
                                                    <div className={`flex ${isOwner ? 'justify-end' : 'justify-start'}`}>
                                                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${isOwner
                                                            ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                                                            : 'bg-white/10 text-white'
                                                            }`}>
                                                            <p className="text-sm">{message.message}</p>
                                                            <p className={`text-xs mt-1 ${isOwner ? 'text-white/70' : 'text-white/50'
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
                                        placeholder="Type a message..."
                                        className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-purple-400"
                                    />
                                    <button
                                        onClick={handleSendMessage}
                                        disabled={!newMessage.trim()}
                                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                    >
                                        <IoSendOutline />
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="text-center">
                                <IoPeopleOutline className="mx-auto text-6xl text-white/30 mb-4" />
                                <h3 className="text-xl font-semibold text-white mb-2">Select a conversation</h3>
                                <p className="text-white/60">Choose an employee from the list to start chatting</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </OwnerLayout>
    );
}

export default OwnerChatPage;