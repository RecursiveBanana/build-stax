"use client";

import { Search, Send, Paperclip, MoreVertical, Trash2, Edit2, Plus, AlertCircle, FileText, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { ConfirmationModal } from "@/components/ui/confirmation-modal";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useEffect, useState, useRef } from "react";
import { chatService } from "@/services/chatService";
import { io, Socket } from "socket.io-client";
import { Chat, Message, User } from "@/types/chat";
import { projectService } from "@/services/projectService";
import { toast } from "sonner";
import axios from "axios";
import Cookies from "js-cookie";

const ENDPOINT = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";
// let socket: Socket; // Removed global variable

// Unified Client Interface (merging User and Chat concept for list)
interface ClientItem {
    user: User; // The client user info
    chat?: Chat; // Existing chat if any
    latestMessage?: Message;
}

export default function AdminMessagesPage() {
    // Data State
    const [clients, setClients] = useState<User[]>([]);
    const [chats, setChats] = useState<Chat[]>([]);
    const [unifiedList, setUnifiedList] = useState<ClientItem[]>([]);
    const [projects, setProjects] = useState<any[]>([]);

    // Selection State
    const [selectedClientItem, setSelectedClientItem] = useState<ClientItem | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [selectedProject, setSelectedProject] = useState<string>("");

    // UI State
    const [user, setUser] = useState<any>(null); // Current Admin User
    const [searchQuery, setSearchQuery] = useState("");
    const [newMessage, setNewMessage] = useState("");
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [showProjectAlert, setShowProjectAlert] = useState(false);

    // Socket State
    const [socket, setSocket] = useState<Socket | null>(null);

    // Upload State
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Edit/Delete State
    const [editingMessage, setEditingMessage] = useState<Message | null>(null);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // ... existing code ...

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

        // Initial Data Fetch
        initializeData();

        return () => {
            // Cleanup socket if needed, though variable ref might be tricky inside async
            // Better handled by a separate effect dependent on socket state or just letting it disconnect naturally on unmount if stored in state
        };
    }, []);

    // Combine Clients and Chats into a single list
    useEffect(() => {
        if (clients.length > 0) {
            const list: ClientItem[] = clients.map(client => {
                // Find existing chat for this client
                // Chat users array contains "me" and "client". Find chat where users includes client._id
                const existingChat = chats.find(c => c.users.some(u => u._id === client._id));
                return {
                    user: client,
                    chat: existingChat,
                    latestMessage: existingChat?.latestMessage
                };
            });

            // Sort: Chats with latest messages first, then alphabetical
            list.sort((a, b) => {
                const dateA = a.latestMessage ? new Date(a.latestMessage.createdAt).getTime() : 0;
                const dateB = b.latestMessage ? new Date(b.latestMessage.createdAt).getTime() : 0;
                return dateB - dateA;
            });

            setUnifiedList(list);
        }
    }, [clients, chats]);

    // Handle Chat/Project Selection
    useEffect(() => {
        if (selectedClientItem) {
            // Reset states
            setMessages([]);
            setShowProjectAlert(false);

            if (selectedClientItem.chat) {
                // Load existing chat
                // If project is selected, fetch messages ONLY for that project
                // If no project selected, we might clear messages or wait for selection
                if (selectedProject) {
                    fetchMessages(selectedClientItem.chat._id, selectedProject);
                }
                if (socket) socket.emit("join chat", selectedClientItem.chat._id);
            } else {
                // Logic for new chat - nothing to fetch yet
                setMessages([]);
            }
        }
    }, [selectedClientItem, selectedProject, socket]); // Removed chats dependency to prevent auto-refetching on list update

    // Periodic Refresh (every 10 seconds)
    useEffect(() => {
        if (!selectedClientItem?.chat || !selectedProject) return;

        const intervalId = setInterval(() => {
            if (selectedClientItem.chat) {
                fetchMessages(selectedClientItem.chat._id, selectedProject);
            }
        }, 10000);

        return () => clearInterval(intervalId);
    }, [selectedClientItem, selectedProject]);

    // Global Socket Listener for List Updates
    useEffect(() => {
        if (!socket) return;

        const handleNewMessageGlobal = (newMessageReceived: Message) => {
            // Refresh the chat list to show new message preview / badge
            refreshChats();

            // Note: The specific chat listener handles the message display if selected
        };

        socket.on("message received", handleNewMessageGlobal);

        return () => {
            socket.off("message received", handleNewMessageGlobal);
        };
    }, [socket]);

    // Handle Chat/Project Selection - Socket Listeners
    useEffect(() => {
        if (selectedClientItem) {
            if (socket) {
                // Remove previous specific listeners to avoid duplicates
                socket.off("message received");

                // Re-bind global listener (hacky but ensures we don't lose it if we clear all)
                // Better approach: Use named functions

                socket.on("message received", (newMessageReceived: Message) => {
                    // 1. Refresh global list ALWAYS
                    refreshChats();

                    // 2. Logic to update current messages view if matches
                    if (selectedClientItem.chat && selectedClientItem.chat._id === newMessageReceived.chat._id) {
                        // Check Project Isolation: Only show if it matches selected project OR if user wants to see all (not implemented yet)
                        // Assuming strict isolation:
                        // Safe extraction of project ID whether it's populated or just an ID string/object
                        const msgProject = newMessageReceived.project;
                        const msgProjectId = (msgProject && typeof msgProject === 'object' && '_id' in msgProject)
                            ? (msgProject as any)._id
                            : String(msgProject || "");

                        if (selectedProject && String(msgProjectId) === String(selectedProject)) {
                            setMessages((prev) => [...prev, newMessageReceived]);
                            scrollToBottom();
                        } else if (!selectedProject) {
                            // User hasn't selected a project? Ideally they should to see messages.
                            // But if they haven't, maybe we don't show incoming? 
                            // Let's stick to strict: No project selected = No messages shown/received live
                        }
                    }

                    // Always refresh chat list/notify badge
                    refreshChats();
                });
            }
        }
    }, [selectedClientItem, selectedProject, socket]);

    const initializeData = async () => {
        setIsLoadingData(true);
        try {
            await Promise.all([
                refreshChats(),
                fetchClients(),
                fetchProjects()
            ]);
        } catch (error) {
            console.error("Initialization failed", error);
        } finally {
            setIsLoadingData(false);
        }
    };

    const refreshChats = async () => {
        try {
            const data = await chatService.fetchChats();
            setChats(data);
        } catch (error) {
            console.error("Failed to fetch chats", error);
        }
    };

    const fetchClients = async () => {
        try {
            const data = await chatService.fetchAllClients();
            setClients(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Failed to fetch clients", error);
        }
    };

    const fetchProjects = async () => {
        try {
            const res = await projectService.getAllProjects().catch(() => []);
            setProjects(Array.isArray(res) ? res : []);
        } catch (error) {
            console.warn("Failed to fetch projects", error);
        }
    };

    const fetchMessages = async (chatId: string, projectId: string) => {
        try {
            const data = await chatService.fetchMessages(chatId, projectId);
            setMessages(data);
            setTimeout(scrollToBottom, 100);
        } catch (error) {
            console.error("Failed to fetch messages", error);
        }
    };

    const handleSendMessage = async (attachments: any[] = []) => {
        if (!selectedClientItem) return;
        if ((!newMessage && !editingMessage && attachments.length === 0)) return;

        // Enforce Project Context
        if (!selectedProject) {
            setShowProjectAlert(true);
            return;
        }

        try {
            if (editingMessage) {
                // Edit Logic
                const updatedMsg = await chatService.editMessage(editingMessage._id, newMessage);
                setMessages(messages.map(m => m._id === updatedMsg._id ? updatedMsg : m));
                setEditingMessage(null);
                setNewMessage("");
            } else {
                // Send Logic
                let chatId = selectedClientItem.chat?._id;

                // Create Chat if doesn't exist
                if (!chatId) {
                    const newChat = await chatService.accessChat(selectedClientItem.user._id);
                    chatId = newChat._id;
                    // Update local state to reflect new chat exists
                    const updatedItem = { ...selectedClientItem, chat: newChat };
                    setSelectedClientItem(updatedItem);
                    // Join room
                    if (socket) socket.emit("join chat", chatId);
                }

                if (chatId) {
                    const msg = await chatService.sendMessage(chatId, newMessage, attachments, selectedProject);

                    setMessages([...messages, msg]);
                    if (socket) socket.emit("new message", msg);
                    setNewMessage("");
                    scrollToBottom();
                    refreshChats(); // To update sidebar order
                }
            }
        } catch (error) {
            console.error("Failed to send/edit message", error);
        }
    };

    // Confirmation Dialog State
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [messageToDelete, setMessageToDelete] = useState<string | null>(null);

    const confirmDeleteMessage = (id: string) => {
        setMessageToDelete(id);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteMessage = async () => {
        if (!messageToDelete) return;
        try {
            await chatService.deleteMessage(messageToDelete);
            setMessages(messages.map(m => {
                if (m._id === messageToDelete) {
                    return { ...m, isDeleted: true, content: "This message was deleted", attachments: [] };
                }
                return m;
            }));
        } catch (error) {
            console.error("Failed to delete message", error);
        } finally {
            setIsDeleteModalOpen(false);
            setMessageToDelete(null);
        }
    };

    const startEditing = (msg: Message) => {
        setEditingMessage(msg);
        setNewMessage(msg.content);
    };

    // File Upload Handler
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        try {
            const uploadRes = await chatService.uploadFile(file);
            // After upload, send message immediately with attachment
            // Attachment format: { name: string, url: string, type: string }
            const attachment = {
                name: file.name,
                url: uploadRes.url,
                type: file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'file'
            };

            await handleSendMessage([attachment]);

        } catch (error) {
            console.error("Upload failed", error);
            toast.error("File upload failed");
        } finally {
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const getProjectName = (id: string) => projects.find(p => p._id === id)?.name || "Unknown";

    const filteredList = unifiedList.filter(item =>
        item.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.user.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Filter projects for the selected client
    const clientProjects = selectedClientItem
        ? projects.filter(p => (p.client?._id || p.client) === selectedClientItem.user._id)
        : [];

    return (
        <div className="flex flex-col space-y-4 min-h-0">
            <div className="mb-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Messages & Support</h1>
                <p className="text-gray-500">Communicate with clients and manage support tickets.</p>
            </div>

            <Tabs defaultValue="messages" className="flex-1 flex flex-col min-h-0">
                <TabsList className="bg-white border border-gray-200 w-fit p-1 rounded-lg mb-4">
                    <TabsTrigger
                        value="messages"
                        className="data-[state=active]:bg-gray-900 data-[state=active]:text-white px-6 rounded-md"
                    >
                        Messages <Badge variant="secondary" className="ml-2 bg-blue-100/50 text-blue-700">{unifiedList.length}</Badge>
                    </TabsTrigger>
                    {/* <TabsTrigger value="tickets" className="px-6 rounded-md">
                        Support Tickets
                    </TabsTrigger> */}
                </TabsList>

                <TabsContent value="messages" className="flex-1 mt-0 flex flex-col h-[75vh] min-h-[500px]">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full min-h-0">
                        {/* Client List Sidebar */}
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
                            <div className="p-4 border-b border-gray-100">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        placeholder="Search clients..."
                                        className="pl-10 border-gray-200 bg-gray-50/50"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>

                            <ScrollArea className="flex-1">
                                {isLoadingData ? (
                                    <div className="flex justify-center p-8">
                                        <Spinner size="md" className="text-gray-400" />
                                    </div>
                                ) : filteredList.length === 0 ? (
                                    <div className="p-8 text-center text-gray-400 text-sm">
                                        No clients found.
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-50">
                                        {filteredList.map((item) => {
                                            const isActive = selectedClientItem?.user._id === item.user._id;
                                            return (
                                                <div
                                                    key={item.user._id}
                                                    onClick={() => setSelectedClientItem(item)}
                                                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${isActive ? 'bg-blue-50/50' : ''}`}
                                                >
                                                    <div className="flex gap-3">
                                                        <Avatar>
                                                            <AvatarFallback className="bg-slate-200 text-slate-700">
                                                                {item.user.name?.charAt(0).toUpperCase() || "U"}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className={`font-medium truncate ${isActive ? 'text-blue-700' : 'text-gray-900'}`}>
                                                                    {item.user.name}
                                                                </span>
                                                                <span className="text-xs text-gray-400 whitespace-nowrap">
                                                                    {item.latestMessage && new Date(item.latestMessage.createdAt).toLocaleDateString()}
                                                                </span>
                                                            </div>
                                                            <p className="text-sm truncate text-gray-500">
                                                                {item.latestMessage ? item.latestMessage.content : "Start a new conversation"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </ScrollArea>
                        </div>

                        {/* Chat Interface */}
                        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 shadow-sm flex flex-col overflow-hidden relative h-full min-h-0">
                            {selectedClientItem ? (
                                <>
                                    {/* Chat Header */}
                                    <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white z-10">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarFallback className="bg-slate-100 text-slate-700 font-semibold">
                                                    {selectedClientItem.user.name?.charAt(0).toUpperCase()}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <h3 className="font-bold text-gray-900">{selectedClientItem.user.name}</h3>
                                                <div className="text-xs text-gray-500">{selectedClientItem.user.email}</div>
                                            </div>
                                        </div>

                                        {/* Project Selector (REQUIRED) */}
                                        <div className="flex flex-col items-end gap-1">
                                            <div className="w-[200px]">
                                                <Select value={selectedProject} onValueChange={(val) => {
                                                    setSelectedProject(val);
                                                    setShowProjectAlert(false);
                                                }}>
                                                    <SelectTrigger className={`border-gray-200 bg-gray-50 ${showProjectAlert ? 'border-red-500 ring-1 ring-red-500' : ''}`}>
                                                        <SelectValue placeholder="Select Project Contex" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {clientProjects.length > 0 ? (
                                                            clientProjects.map(p => (
                                                                <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>
                                                            ))
                                                        ) : (
                                                            <div className="p-2 text-xs text-gray-400 text-center">No projects found</div>
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            {showProjectAlert && (
                                                <span className="text-[10px] text-red-500 flex items-center gap-1 font-medium">
                                                    <AlertCircle className="w-3 h-3" /> Select a project to chat
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Chat Body */}
                                    <div className="flex-1 p-6 bg-slate-50/30 overflow-y-auto min-h-0">
                                        {!selectedClientItem.chat && messages.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3">
                                                    <Plus className="w-6 h-6 text-blue-500" />
                                                </div>
                                                <p>This is the beginning of your conversation with <span className="font-semibold text-gray-600">{selectedClientItem.user.name}</span>.</p>
                                                <p className="text-sm mt-1">Select a project context above to start messaging.</p>
                                            </div>
                                        ) : !selectedProject ? (
                                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                                    <AlertCircle className="w-6 h-6 text-gray-400" />
                                                </div>
                                                <p>Please select a project to view messages.</p>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                {messages.map((msg) => {
                                                    const currentUserId = user?._id || user?.id;
                                                    const senderId = (msg.sender as any)?._id || (msg.sender as any)?.id || msg.sender;
                                                    // Ensure strict string comparison
                                                    const isMe = currentUserId && String(currentUserId) === String(senderId);

                                                    return (
                                                        <div
                                                            key={msg._id}
                                                            className={`flex max-w-[85%] ${isMe ? 'ml-auto justify-end' : ''}`}
                                                        >
                                                            {!isMe && (
                                                                <Avatar className="h-8 w-8 mt-1 mr-2 flex-shrink-0">
                                                                    <AvatarFallback>{msg.sender.name?.charAt(0).toUpperCase()}</AvatarFallback>
                                                                </Avatar>
                                                            )}

                                                            <div className={`group relative flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                                                                <div className={`text-[10px] text-gray-400 mb-1 px-1`}>
                                                                    {isMe ? 'You' : msg.sender.name}, {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                </div>

                                                                <div
                                                                    className={`p-3.5 rounded-2xl text-sm shadow-sm ${isMe
                                                                        ? 'bg-blue-600 text-white rounded-tr-none'
                                                                        : 'bg-white border border-gray-100 text-gray-700 rounded-tl-none'
                                                                        }`}
                                                                >
                                                                    {msg.content}
                                                                    {msg.attachments?.length > 0 && (
                                                                        <div className="mt-2 space-y-1">
                                                                            {msg.attachments.map((att, i) => {
                                                                                const attUrl = att.url.startsWith('http')
                                                                                    ? att.url
                                                                                    : (process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') + att.url);

                                                                                return (
                                                                                    <a
                                                                                        key={i}
                                                                                        href={attUrl}
                                                                                        target="_blank"
                                                                                        rel="noopener noreferrer"
                                                                                        className={`flex items-center gap-2 text-xs p-2 rounded ${isMe ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
                                                                                    >
                                                                                        {att.type === 'image' ? <ImageIcon className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                                                                                        <span className="truncate max-w-[150px]">{att.name || "Attachment"}</span>
                                                                                    </a>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                    )}
                                                                    {msg.isEdited && <div className="text-[10px] opacity-70 mt-1 italic">(edited)</div>}
                                                                </div>

                                                                {/* Edit/Delete Actions (Only for Me) */}
                                                                {isMe && !msg.isDeleted && (
                                                                    <div className={`absolute top-2 -left-14 hidden group-hover:flex gap-1 bg-white p-1 rounded-lg border shadow-sm`}>
                                                                        <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-slate-100" onClick={() => startEditing(msg)}>
                                                                            <Edit2 className="w-3 h-3 text-slate-500" />
                                                                        </Button>
                                                                        <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-slate-100" onClick={() => confirmDeleteMessage(msg._id)}>
                                                                            <Trash2 className="w-3 h-3 text-red-500" />
                                                                        </Button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            {isMe && (
                                                                <Avatar className="h-8 w-8 mt-1 ml-2 flex-shrink-0">
                                                                    <AvatarFallback className="bg-blue-100 text-blue-600">
                                                                        {user?.name?.charAt(0).toUpperCase()}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                                <div ref={messagesEndRef} />
                                            </div>
                                        )}
                                    </div>

                                    {/* Chat Footer */}
                                    <div className="p-4 border-t border-gray-100 bg-white">
                                        <div className="flex items-center gap-3 bg-gray-50 rounded-xl p-2 border border-gray-200 focus-within:ring-2 focus-within:ring-slate-500/10 transition-all">
                                            {/* File Upload Input */}
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                className="hidden"
                                                onChange={handleFileUpload}
                                                accept="image/*,video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                                            />
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="text-gray-400 hover:text-gray-600 h-8 w-8 hover:bg-white shrink-0"
                                                onClick={() => fileInputRef.current?.click()}
                                                disabled={isUploading}
                                            >
                                                {isUploading ? <Spinner size="sm" /> : <Paperclip className="w-5 h-5" />}
                                            </Button>

                                            <Input
                                                placeholder={editingMessage ? "Edit message..." : "Type your message..."}
                                                value={newMessage}
                                                onChange={(e) => setNewMessage(e.target.value)}
                                                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                                className="border-0 bg-transparent shadow-none focus-visible:ring-0 p-0 text-gray-700 placeholder:text-gray-400"
                                            />
                                            {editingMessage && (
                                                <Button variant="ghost" size="sm" onClick={() => { setEditingMessage(null); setNewMessage(""); }}>Cancel</Button>
                                            )}
                                            <Button size="icon" className="bg-slate-900 hover:bg-slate-800 h-8 w-8 rounded-lg shrink-0" onClick={() => handleSendMessage()} disabled={!newMessage.trim() && !isUploading}>
                                                <Send className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-50/30">
                                    <div className="bg-white p-4 rounded-full mb-4 shadow-sm border border-gray-100">
                                        <MoreVertical className="w-8 h-8 opacity-20" />
                                    </div>
                                    <h3 className="font-semibold text-gray-900 mb-1">No conversation selected</h3>
                                    <p className="text-sm">Select a client from the list to start chatting</p>
                                </div>
                            )}
                        </div>
                    </div>
                </TabsContent>


            </Tabs>

            <ConfirmationModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={handleDeleteMessage}
                title="Delete Message"
                description="Are you sure you want to delete this message? This action cannot be undone."
                confirmText="Delete Message"
                variant="destructive"
            />
        </div>
    );
}
