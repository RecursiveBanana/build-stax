"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { Upload, Plus } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";

const formSchema = z.object({
    title: z.string().min(1, "Title is required"),
    excerpt: z.string().min(1, "Excerpt is required"),
    content: z.string().min(1, "Content is required"),
    tags: z.string().optional(), // Comma separated
    isPublished: z.boolean(),
    coverImage: z.string().min(1, "Cover Image is required"),
});

export function BlogDialog({
    blogToEdit,
    onBlogSaved,
    trigger,
}: {
    blogToEdit?: any;
    onBlogSaved: () => void;
    trigger?: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: blogToEdit?.title || "",
            excerpt: blogToEdit?.excerpt || "",
            content: blogToEdit?.content || "",
            tags: blogToEdit?.tags?.join(", ") || "",
            isPublished: blogToEdit?.isPublished || false,
            coverImage: blogToEdit?.coverImage || "",
        },
    });

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        setIsSubmitting(true);
        try {
            const token = Cookies.get("token");
            const tagsArray = values.tags
                ? values.tags.split(",").map((t) => t.trim())
                : [];

            const payload = {
                ...values,
                tags: tagsArray,
            };

            if (blogToEdit) {
                await axios.put(
                    `${process.env.NEXT_PUBLIC_API_URL}/blogs/${blogToEdit._id}`,
                    payload,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Blog updated successfully");
            } else {
                await axios.post(
                    `${process.env.NEXT_PUBLIC_API_URL}/blogs`,
                    payload,
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Blog created successfully");
            }
            setOpen(false);
            onBlogSaved();
            form.reset();
        } catch (error) {
            toast.error("Failed to save blog");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append("image", file);

        try {
            // Assuming API is on port 5000, and client on 3000. 
            // We need full URL for image if we want to display it easily cross-origin or just the path.
            // The backend returns `/uploads/filename`.
            // We should prepend API URL base if it's relative, or handle it in display.
            // Let's store the full URL or relative path?
            // Best to store partial path `/uploads/...` and prepend backend URL when displaying.
            // BUT, for simplicity in `img src`, let's just use the returned URL.
            // Wait, if next.js is on 3000 and express on 5000, `/uploads` won't work on 3000 unless proxied.
            // I should store `http://localhost:5000/uploads/...` or just `/uploads/...` and handle domain in generic component.
            // Let's assume standard behavior: Store what backend returns.
            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_API_URL}/upload`,
                formData,
                { headers: { "Content-Type": "multipart/form-data" } }
            );

            // If the backend returns a full S3 URL (starts with http/https), use it directly
            // Otherwise, prepend the API base URL for local uploads
            const uploadedUrl = response.data.url;
            const fullUrl = uploadedUrl.startsWith('http')
                ? uploadedUrl
                : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || ''}${uploadedUrl}`;

            form.setValue("coverImage", fullUrl);
            toast.success("Image uploaded!");
        } catch (error) {
            toast.error("Image upload failed");
            console.error(error);
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                {trigger || <Button><Plus className="mr-2 h-4 w-4" /> Add Blog</Button>}
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{blogToEdit ? "Edit Blog" : "Create New Blog"}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                        {/* Title */}
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Title</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Blog title" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Excerpt */}
                        <FormField
                            control={form.control}
                            name="excerpt"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Excerpt (Short summary)</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Brief description..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Content */}
                        <FormField
                            control={form.control}
                            name="content"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Content</FormLabel>
                                    <FormControl>
                                        <Textarea className="min-h-[200px]" placeholder="Full blog content (Markdown supported)..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Cover Image Upload */}
                        <FormField
                            control={form.control}
                            name="coverImage"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cover Image</FormLabel>
                                    <div className="flex gap-4 items-center">
                                        <Input
                                            value={field.value}
                                            onChange={field.onChange}
                                            placeholder="Image URL"
                                            readOnly
                                        />
                                        <div className="relative">
                                            <input
                                                type="file"
                                                id="file-upload"
                                                className="hidden"
                                                accept="image/*"
                                                onChange={handleImageUpload}
                                                disabled={isUploading}
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                onClick={() => document.getElementById('file-upload')?.click()}
                                                disabled={isUploading}
                                            >
                                                {isUploading ? <Spinner size="sm" /> : <Upload className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </div>
                                    {field.value && (
                                        <img src={field.value} alt="Preview" className="mt-2 h-32 object-cover rounded-md" />
                                    )}
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Tags */}
                        <FormField
                            control={form.control}
                            name="tags"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Tags (Comma separated)</FormLabel>
                                    <FormControl>
                                        <Input placeholder="News, Tech, Update" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {/* Published Status */}
                        <FormField
                            control={form.control}
                            name="isPublished"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                    <div className="space-y-0.5">
                                        <FormLabel className="text-base">Publish immediately</FormLabel>
                                    </div>
                                    <FormControl>
                                        <Switch
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />

                        <div className="flex justify-end gap-2 pt-4">
                            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? "Saving..." : "Save Blog"}
                            </Button>
                        </div>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
