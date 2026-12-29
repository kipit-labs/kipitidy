import { Button, ConfirmDialog } from 'kipitidy';

export const Default = () => (
  <ConfirmDialog
    trigger={<Button variant="destructive" autoFocus>Delete workout</Button>}
    title="Delete this workout?"
    description="Its sets are removed and your records are worked out again."
    onConfirm={() => {}}
  />
);

export const TypeToConfirm = () => (
  <ConfirmDialog
    trigger={<Button variant="destructive">Delete project</Button>}
    title="Delete project acme?"
    description="All its containers, databases and volumes will be destroyed."
    typeToConfirm="acme"
    onConfirm={() => {}}
  />
);
