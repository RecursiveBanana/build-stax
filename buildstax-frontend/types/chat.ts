export interface User {
    _id: string;
    name: string;
    email: string;
    pic?: string;
    role: 'admin' | 'client';
}

export interface Attachment {
    type: 'image' | 'video' | 'file';
    url: string;
    name?: string;
}

export interface Message {
    _id: string;
    sender: User;
    content: string;
    chat: Chat;
    project?: string | { _id: string; name: string };
    readBy: User[];
    attachments: Attachment[];
    isDeleted: boolean;
    isEdited: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Chat {
    _id: string;
    chatName: string;
    isGroupChat: boolean;
    users: User[];
    latestMessage?: Message;
    groupAdmin?: User;
    createdAt: string;
    updatedAt: string;
}
