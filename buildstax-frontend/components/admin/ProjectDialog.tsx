import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { projectService } from "@/services/projectService";
import { chatService } from "@/services/chatService";

interface ProjectDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    project?: any; // If provided, it's edit mode
    onSuccess: () => void;
}

export function ProjectDialog({ open, onOpenChange, project, onSuccess }: ProjectDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [clients, setClients] = useState<any[]>([]);
    const [openCombobox, setOpenCombobox] = useState(false);

    // Form States
    const [name, setName] = useState("");
    const [type, setType] = useState("Development");
    const [client, setClient] = useState("");
    const [status, setStatus] = useState("In Progress");
    const [progress, setProgress] = useState("0");
    const [budget, setBudget] = useState("0");
    const [manager, setManager] = useState("");
    const [deadline, setDeadline] = useState("");
    const [description, setDescription] = useState("");
    const [implementationPlan, setImplementationPlan] = useState("");
    const [technologies, setTechnologies] = useState("");

    // Fetch clients on mount
    useEffect(() => {
        const fetchClients = async () => {
            try {
                // @ts-ignore
                const data = await chatService.fetchAllClients();
                setClients(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error("Failed to fetch clients");
            }
        };
        if (open) fetchClients();
    }, [open]);

    // Populate form if editing
    useEffect(() => {
        if (project) {
            setName(project.name);
            setType(project.type);
            setClient(project.client._id || project.client);
            setStatus(project.status);
            setProgress(project.progress.toString());
            setBudget(project.budget ? project.budget.toString() : "0");
            setManager(project.manager);
            setDeadline(new Date(project.deadline).toISOString().split("T")[0]);
            setDescription(project.description || "");
            setImplementationPlan(project.implementationPlan || "");
            setTechnologies(project.technologies ? project.technologies.join(", ") : "");
        } else {
            // Reset form
            setName("");
            setType("Development");
            setClient("");
            setStatus("In Progress");
            setProgress("0");
            setBudget("0");
            setManager("");
            setDeadline("");
            setDescription("");
            setImplementationPlan("");
            setTechnologies("");
        }
    }, [project, open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const payload = {
                name,
                type: type as any,
                client,
                status,
                progress: parseInt(progress),
                budget: parseInt(budget) || 0,
                manager,
                deadline: new Date(deadline),
                description,
                implementationPlan,
                technologies: technologies.split(",").map(t => t.trim()).filter(Boolean)
            };

            if (project) {
                await projectService.updateProject(project._id, payload);
                toast.success("Project updated successfully");
            } else {
                await projectService.createProject(payload);
                toast.success("Project created successfully");
            }
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to save project");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{project ? "Edit Project" : "Create New Project"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Project Name</Label>
                            <Input value={name} onChange={(e) => setName(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label>Type</Label>
                            <Select value={type} onValueChange={setType}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Development">Development</SelectItem>
                                    <SelectItem value="Research">Research</SelectItem>
                                    <SelectItem value="Design">Design</SelectItem>
                                    <SelectItem value="Consulting">Consulting</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 flex flex-col">
                            <Label className="mb-2">Client</Label>
                            <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={openCombobox}
                                        className="w-full justify-between font-normal"
                                    >
                                        {client
                                            ? clients.find((c) => c._id === client)?.name || "Unknown Client"
                                            : "Select Client..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[400px] p-0" align="start">
                                    <Command>
                                        <CommandInput placeholder="Search client name, email..." />
                                        <CommandList>
                                            <CommandEmpty>No client found.</CommandEmpty>
                                            <CommandGroup>
                                                {clients.map((c) => (
                                                    <CommandItem
                                                        key={c._id}
                                                        value={`${c.name} ${c.email} ${c.company || ""}`}
                                                        onSelect={() => {
                                                            setClient(c._id);
                                                            setOpenCombobox(false);
                                                        }}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                client === c._id ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        <div className="flex flex-col">
                                                            <span>{c.name}</span>
                                                            <span className="text-xs text-muted-foreground">{c.email}</span>
                                                        </div>
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="space-y-2">
                            <Label>Manager</Label>
                            <Input value={manager} onChange={(e) => setManager(e.target.value)} required placeholder="Project Manager Name" />
                        </div>
                    </div>

                    <div className="grid grid-cols-4 gap-4">
                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="In Progress">In Progress</SelectItem>
                                    <SelectItem value="In Review">In Review</SelectItem>
                                    <SelectItem value="On Hold">On Hold</SelectItem>
                                    <SelectItem value="Completed">Completed</SelectItem>
                                    <SelectItem value="Delivered">Delivered</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Progress (%)</Label>
                            <Input type="number" min="0" max="100" value={progress} onChange={(e) => setProgress(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label>Budget (₹)</Label>
                            <Input type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="0" />
                        </div>
                        <div className="space-y-2">
                            <Label>Deadline</Label>
                            <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Technologies (comma separated)</Label>
                        <Input value={technologies} onChange={(e) => setTechnologies(e.target.value)} placeholder="React, Node.js, MongoDB" />
                    </div>

                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Project description..." />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-primary font-bold">Backend Implementation Plan</Label>
                        <Textarea
                            value={implementationPlan}
                            onChange={(e) => setImplementationPlan(e.target.value)}
                            placeholder="Detailed technical plan for the client..."
                            className="h-32 font-mono text-sm"
                        />
                        <p className="text-xs text-muted-foreground">Markdown supported. This will be visible to the client.</p>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={isLoading}>{isLoading ? "Saving..." : "Save Project"}</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
