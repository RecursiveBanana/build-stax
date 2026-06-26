"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Home, Search } from "lucide-react";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center space-y-8">
                {/* Visual */}
                <div className="relative mx-auto w-64 h-64 mb-8">
                    <div className="absolute inset-0 bg-blue-100 rounded-full animate-pulse opacity-20"></div>
                    <div className="relative flex items-center justify-center h-full">
                        <div className="text-[120px] font-black text-blue-600 leading-none">404</div>
                    </div>
                    {/* Decorative Elements */}
                    <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-orange-400 rounded-full"></div>
                    <div className="absolute top-1/4 right-0 translate-x-1/2 w-6 h-6 bg-teal-400 rounded-full"></div>
                    <div className="absolute bottom-0 left-1/4 w-3 h-3 bg-purple-400 rounded-full"></div>
                </div>

                {/* Content */}
                <div className="space-y-4">
                    <h1 className="text-2xl font-bold text-gray-900">Page Not Found</h1>
                    <p className="text-gray-500">
                        Oops! The page you're looking for doesn't exist or has been moved.
                    </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Button variant="outline" asChild className="w-full sm:w-auto">
                        <Link href="javascript:history.back()">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Go Back
                        </Link>
                    </Button>
                    <Button asChild className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700">
                        <Link href="/">
                            <Home className="w-4 h-4 mr-2" />
                            Back to Home
                        </Link>
                    </Button>
                </div>

                <div className="pt-8 border-t border-gray-100">
                    <p className="text-xs text-gray-400">
                        Buildstax Platform &copy; {new Date().getFullYear()}
                    </p>
                </div>
            </div>
        </div>
    );
}
