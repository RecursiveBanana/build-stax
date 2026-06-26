"use client";

import { useState, useEffect } from "react";
import { Search, MoreHorizontal, Pencil, Trash2, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import Image from "next/image";

interface Testimonial {
    _id: string;
    name: string;
    role: string;
    company: string;
    content: string;
    rating: number;
    image: string;
    isPublished: boolean;
}

export default function AdminTestimonialsPage() {
    const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [currentTestimonial, setCurrentTestimonial] = useState<Partial<Testimonial>>({
        rating: 5,
        isPublished: true
    });
    const [isEditing, setIsEditing] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [testimonialToDelete, setTestimonialToDelete] = useState<string | null>(null);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImage(true);
        const formData = new FormData();
        formData.append("image", file);

        try {
            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/upload`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );

            // If S3 URL (starts with http), use directly; otherwise prepend API base
            const uploadedUrl = response.data.url;
            const fullUrl = uploadedUrl.startsWith('http')
                ? uploadedUrl
                : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${uploadedUrl}`;

            setCurrentTestimonial({ ...currentTestimonial, image: fullUrl });
            toast.success("Image uploaded successfully!");
        } catch (error) {
            toast.error("Failed to upload image");
            console.error(error);
        } finally {
            setUploadingImage(false);
        }
    };

    const fetchTestimonials = async () => {
        setIsLoading(true);
        try {
            const token = Cookies.get("token");
            const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/testimonials/admin/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTestimonials(response.data);
        } catch (error) {
            toast.error("Failed to fetch testimonials");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTestimonials();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = Cookies.get("token");
            if (isEditing && currentTestimonial._id) {
                await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/testimonials/${currentTestimonial._id}`, currentTestimonial, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success("Testimonial updated");
            } else {
                await axios.post(`${process.env.NEXT_PUBLIC_API_URL}/testimonials`, currentTestimonial, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success("Testimonial created");
            }
            setIsDialogOpen(false);
            fetchTestimonials();
            resetForm();
        } catch (error) {
            toast.error("Failed to save testimonial");
        }
    };


    const handleDeleteClick = (id: string) => {
        setTestimonialToDelete(id);
    };

    const confirmDelete = async () => {
        if (!testimonialToDelete) return;
        try {
            const token = Cookies.get("token");
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/testimonials/${testimonialToDelete}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Testimonial deleted");
            fetchTestimonials();
        } catch (error) {
            toast.error("Failed to delete testimonial");
        } finally {
            setTestimonialToDelete(null);
        }
    };

    const resetForm = () => {
        setCurrentTestimonial({ rating: 5, isPublished: true });
        setIsEditing(false);
    };

    const openEditDialog = (testimonial: Testimonial) => {
        setCurrentTestimonial(testimonial);
        setIsEditing(true);
        setIsDialogOpen(true);
    };

    const filteredTestimonials = testimonials.filter(t =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.company?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Testimonials</h1>
                <p className="text-slate-500">Manage customer reviews and feedback.</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-slate-900">All Testimonials</h2>
                    <div className="flex w-full sm:w-auto items-center gap-4">
                        <div className="relative flex-1 sm:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                placeholder="Search..."
                                className="pl-10 border-slate-200 bg-slate-50"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                                <Button onClick={resetForm} className="bg-indigo-600 hover:bg-indigo-700">
                                    <Plus className="w-4 h-4 mr-2" /> Add New
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle>{isEditing ? "Edit Testimonial" : "Add Testimonial"}</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Name *</Label>
                                            <Input
                                                required
                                                value={currentTestimonial.name || ""}
                                                onChange={(e) => setCurrentTestimonial({ ...currentTestimonial, name: e.target.value })}
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Role *</Label>
                                            <Input
                                                required
                                                value={currentTestimonial.role || ""}
                                                onChange={(e) => setCurrentTestimonial({ ...currentTestimonial, role: e.target.value })}
                                                placeholder="CEO"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Company</Label>
                                        <Input
                                            value={currentTestimonial.company || ""}
                                            onChange={(e) => setCurrentTestimonial({ ...currentTestimonial, company: e.target.value })}
                                            placeholder="Company Name"
                                        />
                                    </div>

                                    {/* Image Upload */}
                                    <div className="space-y-2">
                                        <Label>Profile Image</Label>
                                        <div className="flex gap-3 items-center">
                                            <Input
                                                value={currentTestimonial.image || ""}
                                                onChange={(e) => setCurrentTestimonial({ ...currentTestimonial, image: e.target.value })}
                                                placeholder="Image URL or upload"
                                                readOnly={uploadingImage}
                                            />
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    id="testimonial-image-upload"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={handleImageUpload}
                                                    disabled={uploadingImage}
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    onClick={() => document.getElementById('testimonial-image-upload')?.click()}
                                                    disabled={uploadingImage}
                                                >
                                                    {uploadingImage ? <Spinner size="sm" /> : <Plus className="h-4 w-4" />}
                                                </Button>
                                            </div>
                                        </div>
                                        {currentTestimonial.image && (
                                            <div className="mt-2 flex items-center gap-3">
                                                <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-200">
                                                    <Image
                                                        src={currentTestimonial.image}
                                                        alt="Preview"
                                                        width={64}
                                                        height={64}
                                                        className="object-cover w-full h-full"
                                                    />
                                                </div>
                                                <p className="text-xs text-slate-500">Image preview</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Star Rating Selector */}
                                    <div className="space-y-2">
                                        <Label>Rating *</Label>
                                        <div className="flex gap-2 items-center p-3 border border-slate-200 rounded-lg bg-slate-50">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    type="button"
                                                    onClick={() => setCurrentTestimonial({ ...currentTestimonial, rating: star })}
                                                    className="transition-all hover:scale-110"
                                                >
                                                    <Star
                                                        className={`w-8 h-8 transition-colors ${star <= (currentTestimonial.rating || 0)
                                                            ? 'fill-yellow-400 text-yellow-400'
                                                            : 'text-slate-300'
                                                            }`}
                                                    />
                                                </button>
                                            ))}
                                            <span className="ml-2 text-sm font-medium text-slate-700">
                                                {currentTestimonial.rating || 0}/5
                                            </span>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Testimonial Content *</Label>
                                        <Textarea
                                            required
                                            value={currentTestimonial.content || ""}
                                            onChange={(e) => setCurrentTestimonial({ ...currentTestimonial, content: e.target.value })}
                                            placeholder="Share your experience..."
                                            className="min-h-[120px]"
                                        />
                                        <p className="text-xs text-slate-500">{(currentTestimonial.content || "").length} characters</p>
                                    </div>

                                    <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg bg-slate-50">
                                        <div>
                                            <Label className="font-medium text-slate-900">Publish Status</Label>
                                            <p className="text-xs text-slate-500 mt-1">Make this testimonial visible on the website</p>
                                        </div>
                                        <Switch
                                            checked={currentTestimonial.isPublished}
                                            onCheckedChange={(checked) => setCurrentTestimonial({ ...currentTestimonial, isPublished: checked })}
                                        />
                                    </div>

                                    <div className="flex gap-2 pt-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setIsDialogOpen(false)}
                                            className="flex-1"
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="submit"
                                            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                                            disabled={uploadingImage}
                                        >
                                            {uploadingImage ? "Uploading..." : "Save Testimonial"}
                                        </Button>
                                    </div>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50">
                                <TableHead>Client</TableHead>
                                <TableHead>Role/Company</TableHead>
                                <TableHead>Rating</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                                        <div className="flex justify-center"><Spinner size="md" /></div>
                                    </TableCell>
                                </TableRow>
                            ) : filteredTestimonials.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">No testimonials found.</TableCell>
                                </TableRow>
                            ) : (
                                filteredTestimonials.map((t) => (
                                    <TableRow key={t._id} className="hover:bg-slate-50">
                                        <TableCell className="font-medium">
                                            <div className="flex items-center gap-3">
                                                {t.image && (
                                                    <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100">
                                                        <Image src={t.image} alt={t.name} width={32} height={32} className="object-cover" />
                                                    </div>
                                                )}
                                                {t.name}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                <span className="font-medium text-slate-900">{t.role}</span>
                                                {t.company && <span className="text-slate-500"> at {t.company}</span>}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex text-yellow-500">
                                                {[...Array(t.rating)].map((_, i) => (
                                                    <Star key={i} className="w-4 h-4 fill-current" />
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={t.isPublished ? "default" : "secondary"} className={t.isPublished ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" : ""}>
                                                {t.isPublished ? "Published" : "Draft"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400">
                                                        <MoreHorizontal className="w-4 h-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => openEditDialog(t)}>
                                                        <Pencil className="mr-2 h-4 w-4" /> Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDeleteClick(t._id)} className="text-red-600">
                                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <AlertDialog open={!!testimonialToDelete} onOpenChange={(open) => !open && setTestimonialToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the testimonial.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
