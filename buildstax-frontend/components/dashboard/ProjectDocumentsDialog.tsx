import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { DocumentList } from "./DocumentList";
import { Document } from "@/types";

interface ProjectDocumentsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    documents: Document[];
    projectName: string;
}

export function ProjectDocumentsDialog({ open, onOpenChange, documents, projectName }: ProjectDocumentsDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Project Documents</DialogTitle>
                    <DialogDescription>
                        Files and documents for {projectName}
                    </DialogDescription>
                </DialogHeader>
                <div className="mt-4 max-h-[60vh] overflow-y-auto pr-1">
                    <DocumentList documents={documents} />
                </div>
            </DialogContent>
        </Dialog>
    );
}
