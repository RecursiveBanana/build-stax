export interface User {
    _id: string;
    name: string;
    email: string;
    role: 'client' | 'admin';
    avatar?: string;
    company?: string;
}

export interface Project {
    _id: string;
    name: string;
    type: 'Development' | 'Research' | 'Design' | 'Consulting';
    client: User | string; // Populated or ID
    status: 'In Progress' | 'In Review' | 'Delivered' | 'On Hold' | 'Completed';
    progress: number;
    manager: string;
    deadline: string; // Date string
    implementationPlan?: string;
    budget: number;
    technologies: string[];
    description?: string;
    nextStep?: string;
    updatedAt: string;
    meetings?: Meeting[];
    documents?: Document[];
}

export interface Document {
    _id?: string;
    name: string;
    url: string;
    type: string; // 'pdf', 'image', 'doc', 'other'
    size?: string;
    uploadedBy?: string; // User ID
    uploadedAt: string; // ISO Date
}

export interface Meeting {
    _id: string;
    topic: string;
    date: string; // Date string from backend
    time: string;
    link?: string;
    status: 'Upcoming' | 'Rescheduled' | 'Completed';
    notes?: string;
}

export interface MeetingFormData {
    topic: string;
    date: Date;
    time: string;
    link?: string;
    status?: 'Upcoming' | 'Rescheduled' | 'Completed';
    notes?: string;
}

export interface ProjectFormData {
    name: string;
    type: Project['type'];
    client: string; // User ID
    manager: string;
    deadline: Date;
    description?: string;
    budget?: number;
    technologies?: string[];
}

export interface Task {
    _id: string;
    project: string;
    milestone?: string;
    name: string;
    isMilestone: boolean;
    status: 'Pending' | 'In Progress' | 'Completed';
    dueDate?: string;
    assignee?: string;
    assigneeInitials?: string;
    createdAt: string;
    updatedAt: string;
}

export interface Deliverable {
    name: string;
    status: 'Pending' | 'In Progress' | 'Done' | 'Completed';
}

export interface Milestone extends Task {
    title: string; // Mapped from name for UI
    approvalDate?: string; // Optional, might not be in backend Task model yet
    tasks?: Task[]; // Subtasks
    progress?: number; // Calculated on frontend or backend
    deliverables?: Deliverable[]; // Mapped from tasks for UI compatibility
}

