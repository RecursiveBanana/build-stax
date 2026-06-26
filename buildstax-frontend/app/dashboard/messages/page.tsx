import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ChatInterface } from "@/components/dashboard/ChatInterface";
import { MessageSquare, Ticket } from "lucide-react";

export default function MessagesPage() {
    return (
        <div className="space-y-4">
            <div className="mb-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Messages & Support</h1>
                <p className="text-gray-500">Communicate with your project team.</p>
            </div>

            <Tabs defaultValue="chat" className="w-full h-full flex flex-col min-h-0">
                <TabsList className="bg-gray-100 p-1 h-auto mb-4 w-fit">
                    <TabsTrigger
                        value="chat"
                        className="data-[state=active]:bg-white data-[state=active]:text-gray-900 data-[state=active]:shadow-sm px-4 py-2 gap-2"
                    >
                        <MessageSquare className="w-4 h-4" /> Project Chat
                    </TabsTrigger>

                </TabsList>

                <TabsContent value="chat" className="mt-0 flex-1 min-h-[500px] h-[75vh]">
                    <ChatInterface />
                </TabsContent>

                <TabsContent value="support">
                    <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-500">
                        No support tickets found.
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
