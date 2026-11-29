import { Button, FloatingInput, ResponsiveSheet, ResponsiveSheetClose, ResponsiveSheetContent, ResponsiveSheetDescription, ResponsiveSheetFooter, ResponsiveSheetHeader, ResponsiveSheetTitle } from 'kipitidy';

export const Open = () => (
  <ResponsiveSheet defaultOpen>
    <ResponsiveSheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
      <ResponsiveSheetHeader>
        <ResponsiveSheetTitle>Add a domain</ResponsiveSheetTitle>
        <ResponsiveSheetDescription>A bottom sheet on phones, a dialog from md.</ResponsiveSheetDescription>
      </ResponsiveSheetHeader>
      <div className="grid gap-4 px-4">
        <FloatingInput label="Domain" defaultValue="app.example.com" />
      </div>
      <ResponsiveSheetFooter>
        <ResponsiveSheetClose asChild><Button variant="outline">Cancel</Button></ResponsiveSheetClose>
        <Button>Add</Button>
      </ResponsiveSheetFooter>
    </ResponsiveSheetContent>
  </ResponsiveSheet>
);
