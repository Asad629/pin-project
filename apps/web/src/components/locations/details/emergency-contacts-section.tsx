"use client";

import { SectionCard } from "@/components/shared/cards/section-card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHasPermission } from "@/hooks/use-auth-access";
import type { EmergencyContact } from "@pin/contracts/entities";
import { Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  useAddEmergencyContact,
  useDeleteEmergencyContact,
  useUpdateEmergencyContact,
} from "../hooks/use-locations";

interface EmergencyContactsSectionProps {
  locationId: string;
  contacts: EmergencyContact[];
}

interface ContactFormState {
  name: string;
  title: string;
  phone: string;
  email: string;
}

const emptyForm: ContactFormState = {
  name: "",
  title: "",
  phone: "",
  email: "",
};

export function EmergencyContactsSection({
  locationId,
  contacts,
}: EmergencyContactsSectionProps) {
  const canWriteLocations = useHasPermission("locations.write");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState<ContactFormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<EmergencyContact | null>(
    null,
  );

  const { mutateAsync: addContact, isPending: isAdding } =
    useAddEmergencyContact();
  const { mutateAsync: updateContact, isPending: isUpdating } =
    useUpdateEmergencyContact();
  const { mutateAsync: deleteContact, isPending: isDeleting } =
    useDeleteEmergencyContact();

  const isSaving = isAdding || isUpdating;

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowAddForm(true);
  };

  const openEdit = (contact: EmergencyContact) => {
    setEditingId(contact.id);
    setForm({
      name: contact.name || "",
      title: contact.title || "",
      phone: contact.phone || "",
      email: contact.email || "",
    });
    setShowAddForm(false);
  };

  const cancel = () => {
    setEditingId(null);
    setShowAddForm(false);
    setForm(emptyForm);
  };

  const handleSave = async () => {
    const data = {
      name: form.name.trim() || undefined,
      title: form.title.trim() || undefined,
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
    };

    if (!data.name && !data.phone && !data.email) return;

    if (editingId) {
      await updateContact({ locationId, contactId: editingId, data });
    } else {
      await addContact({ locationId, data });
    }
    cancel();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteContact({ locationId, contactId: deleteTarget.id });
    setDeleteTarget(null);
  };

  const renderForm = () => (
    <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="ec-name">Name</Label>
          <Input
            id="ec-name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Contact name"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ec-title">Title</Label>
          <Input
            id="ec-title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder="Job title"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="ec-phone">Phone</Label>
          <Input
            id="ec-phone"
            type="tel"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            placeholder="Phone number"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ec-email">Email</Label>
          <Input
            id="ec-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="Email address"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={cancel}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? "Saving..." : editingId ? "Update" : "Add"}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <SectionCard>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-foreground">
            Emergency Contacts
          </span>
          {canWriteLocations && !showAddForm && !editingId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={openAdd}
              className="h-7 px-2"
            >
              <Plus className="h-3.5 w-3.5 mr-1" />
              Add
            </Button>
          )}
        </div>

        {contacts.length === 0 && !showAddForm && (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No emergency contacts
          </p>
        )}

        <div className="divide-y divide-border">
          {contacts.map((contact) =>
            editingId === contact.id ? (
              <div key={contact.id} className="py-3 first:pt-0 last:pb-0">
                {renderForm()}
              </div>
            ) : (
              <div key={contact.id} className="py-3 first:pt-0 last:pb-0 group">
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {contact.name || "Unnamed Contact"}
                    </p>
                    {contact.title && (
                      <p className="text-xs text-muted-foreground">
                        {contact.title}
                      </p>
                    )}
                    {contact.phone && (
                      <a
                        href={`tel:${contact.phone}`}
                        className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline mt-1"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        {contact.phone}
                      </a>
                    )}
                    {contact.email && (
                      <a
                        href={`mailto:${contact.email}`}
                        className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline mt-0.5"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        {contact.email}
                      </a>
                    )}
                  </div>
                  {canWriteLocations && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => openEdit(contact)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                        onClick={() => setDeleteTarget(contact)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ),
          )}
        </div>

        {showAddForm && <div className="mt-3">{renderForm()}</div>}
      </SectionCard>

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Contact</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove{" "}
              {deleteTarget?.name || "this contact"}? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
