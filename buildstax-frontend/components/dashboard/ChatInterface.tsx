"use client";

import { Send, Paperclip, MoreVertical } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useEffect, useState, useRef } from "react";
import { chatService } from "@/services/chatService";
import { io, Socket } from "socket.io-client";
import { Chat, Message } from "@/types/chat";
import { projectService } from "@/services/projectService";
import Cookies from 'js-cookie';
import axios from "axios";

const ENDPOINT = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
export function ChatInterface() {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [newMessage, setNewMessage] = useState("");
    const [chat, setChat] = useState<Chat | null>(null);
    const [user, setUser] = useState<any>(null); // Current Client User
    const [projects, setProjects] = useState<any[]>([]); // User Projects
    const [selectedProjectId, setSelectedProjectId] = useState<string>("");
    const [isLoading, setIsLoading] = useState(true);
    const [attachments, setAttachments] = useState<{ name: string; url: string; type: string }[]>([]);
    const [isUploading, setIsUploading] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };



    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = Cookies.get("token");
                if (token) {
                    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                        headers: { Authorization: `Bearer ${token}` }
                    });
                    setUser(response.data);

                    // Initialize Socket after user is fetched
                    const newSocket = io(ENDPOINT);
                    newSocket.emit("setup", response.data);
                    // newSocket.on("connected", () => console.log("Socket Connected"));
                    setSocket(newSocket);
                }
            } catch (error) {
                console.error("Failed to fetch user", error);
            }
        };

        fetchUser();

        initializeChat();
        fetchProjects();

        return () => {
            // Socket cleanup handled by natural disconnection or separate effect check
        };
    }, []);

    useEffect(() => {
        if (chat && socket) {
            socket.emit("join chat", chat._id);

            const handleMessageReceived = (newMessageReceived: Message) => {
                if (chat._id === newMessageReceived.chat._id) {
                    // Filter by project
                    const msgProject = newMessageReceived.project;
                    const msgProjectId = (msgProject && typeof msgProject === 'object' && '_id' in msgProject)
                        ? (msgProject as any)._id
                        : String(msgProject || "");

                    // If selectedProjectId is set, only show matching messages.
                    const currentProjectId = String(selectedProjectId || "");
                    if (currentProjectId && String(msgProjectId) !== currentProjectId) return;
                    if (!currentProjectId && msgProjectId) return;

                    setMessages((prev) => [...prev, newMessageReceived]);
                    scrollToBottom();
                }
            };

            socket.on("message received", handleMessageReceived);

            // Fetch messages for the selected project
            if (selectedProjectId) {
                fetchMessages(chat._id, selectedProjectId);
            } else {
                setMessages([]);
            }

            return () => {
                socket.off("message received", handleMessageReceived);
            }
        }
    }, [chat, selectedProjectId, socket]); // Re-run when project changes

    // Periodic Refresh (every 10 seconds)
    useEffect(() => {
        if (!chat || !selectedProjectId) return;

        const intervalId = setInterval(() => {
            fetchMessages(chat._id, selectedProjectId);
        }, 10000);

        return () => clearInterval(intervalId);
    }, [chat, selectedProjectId]);

    const initializeChat = async () => {
        setIsLoading(true);
        try {
            // 1. Try to get existing chats
            const existingChats = await chatService.fetchChats();
            if (existingChats && existingChats.length > 0) {
                setChat(existingChats[0]); // Select first chat (usually only one with admin)
            } else {
                // 2. If no chat, find an admin and create one
                const admins = await chatService.fetchAdmins();
                // Ensure admins is an array and has items. 
                // Note: The structure of response might vary based on your backend.
                // Assuming fetchAdmins returns an array of User objects.
                const adminList = Array.isArray(admins) ? admins : (admins?.users || []);

                if (adminList && adminList.length > 0) {
                    const adminId = adminList[0]._id;
                    const newChat = await chatService.accessChat(adminId);
                    setChat(newChat);
                } else {
                    console.warn("No admins found to chat with.");
                }
            }
        } catch (error) {
            console.error("Failed to initialize chat", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchProjects = async () => {
        try {
            // Using mock for now if projectService doesn't have fetchMyProjects
            // Or assuming projectService.getAllProjects()
            // Ensure projectService.getAllProjects exists or use a safer call
            // Fallback to empty array if fails
            const res = await projectService.getAllProjects().catch(() => []);
            const projectList = Array.isArray(res) ? res : [];
            setProjects(projectList);

            // Auto-select first project if available and none selected
            if (projectList.length > 0 && !selectedProjectId) {
                setSelectedProjectId(projectList[0]._id);
            }
        } catch (error) {
            console.warn("Failed to fetch projects", error);
            setProjects([]);
        }
    };

    const fetchMessages = async (chatId: string, projectId: string) => {
        try {
            const data = await chatService.fetchMessages(chatId, projectId);
            setMessages(data);
            scrollToBottom();
        } catch (error) {
            console.error("Failed to fetch messages", error);
        }
    };

    const handleSendMessage = async () => {
        if ((!newMessage && attachments.length === 0) || !chat) return;
        if (!selectedProjectId) {
            // Optionally show error or just return
            return;
        }

        try {
            const msg = await chatService.sendMessage(chat._id, newMessage, attachments, selectedProjectId);
            setMessages([...messages, msg]);
            if (socket) socket.emit("new message", msg);
            setNewMessage("");
            setAttachments([]); // Clear attachments
            scrollToBottom();
        } catch (error) {
            console.error("Failed to send message", error);
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setIsUploading(true);
            try {
                const file = e.target.files[0];
                const data = await chatService.uploadFile(file);

                setAttachments(prev => [...prev, {
                    name: file.name,
                    url: data.url,
                    type: file.type.startsWith('image/') ? 'image' : 'file'
                }]);
            } catch (error) {
                console.error("Failed to upload file", error);
            } finally {
                setIsUploading(false);
                // Reset input
                if (fileInputRef.current) fileInputRef.current.value = "";
            }
        }
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 flex flex-col h-full min-h-0 shadow-sm">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-xl">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-900">Support Chat</h3>
                        <p className="text-xs text-gray-500">We usually reply within 1 hour</p>
                    </div>
                </div>

                {projects.length > 0 && (
                    <Select value={selectedProjectId} onValueChange={setSelectedProjectId}>
                        <SelectTrigger className="w-[200px] bg-gray-50 border-gray-200">
                            <SelectValue placeholder="Select Project Context" />
                        </SelectTrigger>
                        <SelectContent>
                            {projects.map(p => (
                                <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </div>

            {/* Messages Area */}
            <div className="flex-1 min-h-0 p-6 overflow-y-auto space-y-6 bg-slate-50/50">
                {!selectedProjectId ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-400">
                        <div className="bg-white p-4 rounded-full mb-4 shadow-sm border border-gray-100">
                            <MoreVertical className="w-8 h-8 opacity-20" />
                        </div>
                        <h3 className="font-semibold text-gray-900 mb-1">Select a Project</h3>
                        <p className="text-sm">Please select a project context to start chatting.</p>
                    </div>
                ) : isLoading ? (
                    <div className="flex justify-center items-center h-full">
                        <Spinner size="md" className="text-gray-400" />
                    </div>
                ) : messages.length === 0 ? (
                    <div className="text-center text-gray-400 mt-10">
                        <p className="mb-2">👋 Hi {user?.name?.split(' ')[0] || "there"}!</p>
                        <p className="text-sm">Start a conversation with our support team.</p>
                    </div>
                ) : (
                    messages.map((message) => {
                        // Robust ID comparison
                        const currentUserId = user?._id || user?.id;
                        const senderId = (message.sender && typeof message.sender === 'object' && '_id' in message.sender)
                            ? (message.sender as any)._id
                            : message.sender; // Handle if sender is just ID string

                        const isMe = currentUserId && String(currentUserId) === String(senderId);

                        return (
                            <div
                                key={message._id}
                                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                            >
                                <div className="flex items-center gap-2 mb-1 px-1">
                                    <span className="text-xs font-medium text-gray-500">{isMe ? "You" : message.sender.name}</span>
                                    <span className="text-[10px] text-gray-400">
                                        {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <div
                                    className={`max-w-[80%] rounded-2xl p-4 text-sm shadow-sm ${isMe
                                        ? "bg-blue-600 text-white rounded-tr-none"
                                        : "bg-white border border-gray-100 text-gray-700 rounded-tl-none"
                                        }`}
                                >
                                    {message.content}
                                    {message.attachments && message.attachments.length > 0 && (
                                        <div className="mt-2 space-y-1">
                                            {message.attachments.map((att, i) => {
                                                const attUrl = att.url.startsWith('http')
                                                    ? att.url
                                                    : (process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') + att.url);
                                                return (
                                                    <div key={i} className={`text-xs p-1 rounded px-2 ${isMe ? 'bg-white/10' : 'bg-black/10'}`}>
                                                        📎 <a href={attUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{att.name || "Attachment"}</a>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-gray-100 bg-white rounded-b-xl">
                {/* Attachments Preview */}
                {attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                        {attachments.map((att, i) => (
                            <div key={i} className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full border border-blue-100">
                                <span className="max-w-[150px] truncate">{att.name}</span>
                                <button onClick={() => removeAttachment(i)} className="hover:text-red-600 ml-1">×</button>
                            </div>
                        ))}
                    </div>
                )}
                <div className="flex gap-3 bg-gray-50 p-2 rounded-xl border border-gray-200 focus-within:ring-2 focus-within:ring-slate-500/10 transition-all shadow-sm">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-gray-400 hover:text-gray-600 shrink-0 hover:bg-white"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                    >
                        <Paperclip className={`w-5 h-5 ${isUploading ? 'animate-pulse text-blue-500' : ''}`} />
                    </Button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleFileSelect}
                    />
                    <Input
                        className="border-0 bg-transparent focus-visible:ring-0 px-2 shadow-none text-sm placeholder:text-gray-400"
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <Button
                        className="bg-slate-900 hover:bg-slate-800 text-white gap-2 px-4 shadow-none rounded-lg"
                        onClick={handleSendMessage}
                        disabled={(!newMessage.trim() && attachments.length === 0) || isUploading}
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
