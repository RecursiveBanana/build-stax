import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { Plus, Trash2, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

interface InvoiceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function InvoiceDialog({ open, onOpenChange, onSuccess }: InvoiceDialogProps) {
    const [clients, setClients] = useState<any[]>([]);
    const [projects, setProjects] = useState<any[]>([]);
    const [selectedClient, setSelectedClient] = useState("");
    const [selectedProject, setSelectedProject] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [items, setItems] = useState<{ description: string; amount: number | string }[]>([{ description: "", amount: 0 }]);
    const [loading, setLoading] = useState(false);
    const [gstEnabled, setGstEnabled] = useState(false);

    // Combobox states
    const [openClientBox, setOpenClientBox] = useState(false);
    const [openProjectBox, setOpenProjectBox] = useState(false);

    useEffect(() => {
        if (open) {
            fetchClients();
            fetchProjects();
        } else {
            // Reset form when closed
            setSelectedClient("");
            setSelectedProject("");
            setDueDate("");
            setItems([{ description: "", amount: 0 }]);
            setGstEnabled(false);
        }
    }, [open]);

    const fetchClients = async () => {
        try {
            const token = Cookies.get("token");
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/clients`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setClients(res.data);
        } catch (error) {
            console.error("Failed to fetch clients");
        }
    };

    const fetchProjects = async () => {
        try {
            const token = Cookies.get("token");
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/projects`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Filter out completed and delivered projects as per user request
            const activeProjects = res.data.filter((p: any) =>
                p.status !== 'Completed' && p.status !== 'Delivered'
            );
            setProjects(activeProjects);
        } catch (error) {
            console.error("Failed to fetch projects");
        }
    };

    const handleAddItem = () => {
        setItems([...items, { description: "", amount: 0 }]);
    };

    const handleRemoveItem = (index: number) => {
        const newItems = [...items];
        newItems.splice(index, 1);
        setItems(newItems);
    };

    const handleItemChange = (index: number, field: "description" | "amount", value: any) => {
        const newItems = [...items];
        // @ts-ignore
        newItems[index][field] = value;
        setItems(newItems);
    };

    const calculateSubtotal = () => {
        return items.reduce((acc, item) => acc + (Number(item.amount) || 0), 0);
    };

    const calculateTax = () => {
        if (!gstEnabled) return 0;
        return calculateSubtotal() * 0.18;
    };

    const calculateTotal = () => {
        return calculateSubtotal() + calculateTax();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const token = Cookies.get("token");
            const config = { headers: { Authorization: `Bearer ${token}` } };

            // Ensure items have number amounts for backend
            const processedItems = items.map(item => ({
                ...item,
                amount: Number(item.amount) || 0
            }));

            await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/billing/invoices`, {
                client: selectedClient,
                project: selectedProject,
                dueDate,
                items: processedItems,
                gstEnabled // Send GST flag to backend which will calculate final amounts
            }, config);

            toast.success("Invoice created successfully");
            onSuccess();
            onOpenChange(false);
        } catch (error) {
            toast.error("Failed to create invoice");
        } finally {
            setLoading(false);
        }
    };

    // Filter projects by selected client if any
    const filteredProjects = selectedClient
        ? projects.filter(p => p.client?._id === selectedClient || p.client === selectedClient)
        : projects;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Create New Invoice</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2 flex flex-col">
                            <Label>Client</Label>
                            <Popover open={openClientBox} onOpenChange={setOpenClientBox}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={openClientBox}
                                        className="w-full justify-between font-normal"
                                    >
                                        {selectedClient
                                            ? clients.find((client) => client._id === selectedClient)?.name
                                            : "Select Client..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                    <Command>
                                        <CommandInput placeholder="Search client..." />
                                        <CommandList>
                                            <CommandEmpty>No client found.</CommandEmpty>
                                            <CommandGroup>
                                                {clients.map((client) => (
                                                    <CommandItem
                                                        key={client._id}
                                                        value={client.name} // Using name for search
                                                        onSelect={() => {
                                                            setSelectedClient(client._id === selectedClient ? "" : client._id);
                                                            setOpenClientBox(false);
                                                        }}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                selectedClient === client._id ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {client.name}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>

                        <div className="space-y-2 flex flex-col">
                            <Label>Project</Label>
                            <Popover open={openProjectBox} onOpenChange={setOpenProjectBox}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={openProjectBox}
                                        className="w-full justify-between font-normal"
                                    >
                                        {selectedProject
                                            ? projects.find((project) => project._id === selectedProject)?.name
                                            : "Select Project..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                    <Command>
                                        <CommandInput placeholder="Search project..." />
                                        <CommandList>
                                            <CommandEmpty>No project found.</CommandEmpty>
                                            <CommandGroup>
                                                {filteredProjects.map((project) => (
                                                    <CommandItem
                                                        key={project._id}
                                                        value={project.name}
                                                        onSelect={() => {
                                                            setSelectedProject(project._id === selectedProject ? "" : project._id);
                                                            setOpenProjectBox(false);
                                                        }}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                selectedProject === project._id ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {project.name}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Due Date</Label>
                        <Input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            required
                        />
                    </div>

                    <div className="space-y-3">
                        <Label>Items</Label>
                        {items.map((item, index) => (
                            <div key={index} className="flex gap-2 items-start">
                                <Input
                                    placeholder="Description"
                                    className="flex-1" // Ensure description takes remaining space
                                    value={item.description}
                                    onChange={(e) => handleItemChange(index, "description", e.target.value)}
                                    required
                                />
                                <Input
                                    type="number"
                                    placeholder="Amount"
                                    className="w-24" // Fixed width for amount
                                    value={item.amount}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        handleItemChange(index, "amount", val === "" ? "" : parseFloat(val));
                                    }}
                                    required
                                />
                                {items.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="text-red-500 hover:text-red-600 hover:bg-red-50" // Stylized delete button
                                        onClick={() => handleRemoveItem(index)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                )}
                            </div>
                        ))}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleAddItem}
                            className="w-full border-dashed"
                        >
                            <Plus className="w-4 h-4 mr-2" /> Add Item
                        </Button>
                    </div>

                    <div className="flex items-center space-x-2 pt-2">
                        <Checkbox
                            id="gst"
                            checked={gstEnabled}
                            onCheckedChange={(checked) => setGstEnabled(checked as boolean)}
                        />
                        <label
                            htmlFor="gst"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                            GST Involved (18% extra)
                        </label>
                    </div>

                    <div className="space-y-1 pt-2 border-t mt-4">
                        <div className="flex justify-between items-center text-sm text-gray-500">
                            <span>Subtotal:</span>
                            <span>₹{calculateSubtotal().toLocaleString('en-IN')}</span>
                        </div>
                        {gstEnabled && (
                            <div className="flex justify-between items-center text-sm text-gray-500">
                                <span>GST (18%):</span>
                                <span>₹{calculateTax().toLocaleString('en-IN')}</span>
                            </div>
                        )}
                        <div className="flex justify-between items-center font-bold text-lg pt-1">
                            <span>Total Amount:</span>
                            <span>₹{calculateTotal().toLocaleString('en-IN')}</span>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
                            {loading ? "Creating..." : "Create Invoice"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
