"use client";

import { useState, useEffect } from "react";
import { Search, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { BlogDialog } from "@/components/admin/BlogDialog";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";
import { format } from "date-fns";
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

export default function AdminBlogsPage() {
    const [blogs, setBlogs] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [blogToDelete, setBlogToDelete] = useState<string | null>(null);

    const fetchBlogs = async () => {
        setIsLoading(true);
        try {
            const token = Cookies.get("token");
            const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/blogs/admin/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBlogs(response.data);
        } catch (error) {
            toast.error("Failed to fetch blogs");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);


    const handleDeleteClick = (id: string) => {
        setBlogToDelete(id);
    };

    const confirmDelete = async () => {
        if (!blogToDelete) return;
        try {
            const token = Cookies.get("token");
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/blogs/${blogToDelete}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success("Blog deleted successfully");
            fetchBlogs();
        } catch (error) {
            toast.error("Failed to delete blog");
        } finally {
            setBlogToDelete(null);
        }
    };

    const filteredBlogs = blogs.filter(blog =>
        blog.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Blogs</h1>
                <p className="text-slate-500">Manage your news and articles.</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <h2 className="text-lg font-bold text-slate-900">All Posts</h2>
                    <div className="flex w-full sm:w-auto items-center gap-4">
                        <div className="relative flex-1 sm:w-80">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <Input
                                placeholder="Search blogs..."
                                className="pl-10 border-slate-200 bg-slate-50 focus-visible:ring-indigo-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <BlogDialog onBlogSaved={fetchBlogs} />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/50 hover:bg-slate-50/50 border-slate-200">
                                <TableHead className="w-[400px] text-slate-500 font-medium">Title</TableHead>
                                <TableHead className="text-slate-500 font-medium">Status</TableHead>
                                <TableHead className="hidden md:table-cell text-slate-500 font-medium">Published Date</TableHead>
                                <TableHead className="hidden md:table-cell text-right text-slate-500 font-medium">Author</TableHead>
                                <TableHead className="w-[50px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">Loading blogs...</TableCell>
                                </TableRow>
                            ) : filteredBlogs.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-8 text-slate-500">No blogs found.</TableCell>
                                </TableRow>
                            ) : (
                                filteredBlogs.map((blog) => (
                                    <TableRow key={blog._id} className="hover:bg-slate-50 border-slate-100 transition-colors">
                                        <TableCell>
                                            <div className="font-medium text-slate-900 truncate max-w-[400px]">{blog.title}</div>
                                            <div className="text-sm text-slate-500 truncate max-w-[400px]">{blog.slug}</div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="secondary"
                                                className={`font-normal ${blog.isPublished
                                                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200/50"
                                                    : "bg-amber-50 text-amber-700 hover:bg-amber-100 border-amber-200/50"
                                                    }`}
                                            >
                                                {blog.isPublished ? "Published" : "Draft"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell text-slate-600">
                                            {blog.publishedAt ? format(new Date(blog.publishedAt), "MMM d, yyyy") : "-"}
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell text-right text-slate-600">{blog.author || "Admin"}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center justify-end">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                                                            <MoreHorizontal className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="border-slate-200">
                                                        <BlogDialog
                                                            blogToEdit={blog}
                                                            onBlogSaved={fetchBlogs}
                                                            trigger={
                                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-slate-700 focus:bg-slate-50 focus:text-slate-900">
                                                                    <Pencil className="mr-2 h-4 w-4" /> Edit
                                                                </DropdownMenuItem>
                                                            }
                                                        />
                                                        <DropdownMenuItem onClick={() => handleDeleteClick(blog._id)} className="text-red-600 focus:bg-red-50 focus:text-red-700">
                                                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            <AlertDialog open={!!blogToDelete} onOpenChange={(open) => !open && setBlogToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the blog post.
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
