"use client";

import { useState, useEffect } from "react";
import { User, Mail, Building2, Phone, Bell, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        company: "",
        phone: "",
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setIsLoading(true);
        try {
            const token = Cookies.get("token");
            const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/me`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(response.data);
            setFormData({
                name: response.data.name || "",
                email: response.data.email || "",
                company: response.data.company || "",
                phone: response.data.phone || "",
            });
        } catch (error) {
            toast.error("Failed to load profile");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const token = Cookies.get("token");
            await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/users/profile`,
                {
                    name: formData.name,
                    company: formData.company,
                    phone: formData.phone,
                    // Email usually shouldn't be changed directly or needs verification, 
                    // but we'll include it if the backend supports it.
                    email: formData.email
                },
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );
            toast.success("Profile updated successfully");
            fetchProfile(); // Refresh data
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to update profile");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="p-8">Loading profile...</div>;
    }

    const getInitials = (name: string) => {
        return name
            ?.split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .substring(0, 2) || "U";
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Profile & Settings</h1>
                <p className="text-gray-500">Manage your account and preferences.</p>
            </div>

            {/* Profile Information */}
            <div className="bg-white rounded-xl border border-gray-100 p-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-teal-500" /> Profile Information
                </h2>

                <div className="flex items-center gap-6 mb-8">
                    <Avatar className="w-20 h-20 bg-[#1E293B] text-white">
                        <AvatarFallback className="text-xl bg-[#1E293B] text-white">
                            {getInitials(user?.name)}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">{user?.name}</h3>
                        <p className="text-gray-500">{user?.company || "No Company"}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                            id="fullName"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="bg-gray-50/50"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="bg-gray-50/50"
                            disabled // Often email is immutable or requires specific flow
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="company">Company</Label>
                        <Input
                            id="company"
                            value={formData.company}
                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            className="bg-gray-50/50"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                            id="phone"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className="bg-gray-50/50"
                        />
                    </div>
                </div>

                <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="bg-[#1E293B] hover:bg-[#2D3A52]"
                >
                    {isSaving ? "Saving..." : "Save Changes"}
                </Button>
            </div>

            {/* Notification Preferences - Static UI */}

        </div>
    );
}
