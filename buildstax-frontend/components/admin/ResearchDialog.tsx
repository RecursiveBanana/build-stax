import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";
import { toast } from "sonner";
import Cookies from "js-cookie";

interface ResearchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
    research?: any; // For editing
}

export function ResearchDialog({ open, onOpenChange, onSuccess, research }: ResearchDialogProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [clients, setClients] = useState<any[]>([]);

    // Form States
    const [title, setTitle] = useState(research?.title || "");
    const [clientId, setClientId] = useState(research?.client?._id || "");
    const [deadline, setDeadline] = useState(research?.deadline ? new Date(research.deadline).toISOString().split('T')[0] : "");
    const [status, setStatus] = useState(research?.status || "In Progress");

    // Combobox state
    const [openCombobox, setOpenCombobox] = useState(false);

    useEffect(() => {
        if (open) {
            const fetchClients = async () => {
                try {
                    const token = Cookies.get("token");
                    const config = { headers: { Authorization: `Bearer ${token}` } };
                    const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/clients`, config);
                    setClients(res.data);
                } catch (error) {
                    console.error("Failed to fetch clients");
                }
            };
            fetchClients();
        }
    }, [open]);

    // Reset form on open/close or edit mode change
    useEffect(() => {
        if (open) {
            setTitle(research?.title || "");
            setClientId(research?.client?._id || research?.client || ""); // Handle populated or raw ID
            setDeadline(research?.deadline ? new Date(research.deadline).toISOString().split('T')[0] : "");
            setStatus(research?.status || "In Progress");
        }
    }, [open, research]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const token = Cookies.get("token");
            const config = {
                headers: { Authorization: `Bearer ${token}` },
            };

            const payload = {
                title,
                client: clientId,
                deadline,
                status
            };

            if (research) {
                await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/research/${research._id}`, payload, config);
                toast.success("Research project updated");
            } else {
                await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/research`, payload, config);
                toast.success("Research project created");
            }
            onSuccess();
            onOpenChange(false);
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to save research project");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{research ? "Edit Research Project" : "New Research Project"}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label>Research Title</Label>
                        <Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. AI Ethics Study" />
                    </div>

                    <div className="space-y-2 flex flex-col">
                        <Label>Client</Label>
                        <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={openCombobox}
                                    className="w-full justify-between font-normal"
                                >
                                    {clientId
                                        ? clients.find((c) => c._id === clientId)?.name || "Unknown Client"
                                        : "Select Client..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] p-0" align="start">
                                <Command>
                                    <CommandInput placeholder="Search client..." />
                                    <CommandList>
                                        <CommandEmpty>No client found.</CommandEmpty>
                                        <CommandGroup>
                                            {clients.map((c) => (
                                                <CommandItem
                                                    key={c._id}
                                                    value={`${c.name} ${c.email}`}
                                                    onSelect={() => {
                                                        setClientId(c._id);
                                                        setOpenCombobox(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={cn(
                                                            "mr-2 h-4 w-4",
                                                            clientId === c._id ? "opacity-100" : "opacity-0"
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

                    <div className="grid grid-cols-2 gap-4">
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
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Deadline</Label>
                            <Input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} required />
                        </div>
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
