import { useCallback, useState } from "react";

interface UseCrudDialogsReturn<T> {
  // Dialog states
  isCreateOpen: boolean;
  isEditOpen: boolean;
  isDeleteOpen: boolean;

  // Selected item for edit/delete
  selectedItem: T | null;

  // Open dialogs
  openCreate: () => void;
  openEdit: (item: T) => void;
  openDelete: (item: T) => void;

  // Close dialogs
  closeCreate: () => void;
  closeEdit: () => void;
  closeDelete: () => void;
}

export function useCrudDialogs<T>(): UseCrudDialogsReturn<T> {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<T | null>(null);

  const openCreate = useCallback(() => {
    setIsCreateOpen(true);
  }, []);

  const openEdit = useCallback((item: T) => {
    setSelectedItem(item);
    setIsEditOpen(true);
  }, []);

  const openDelete = useCallback((item: T) => {
    setSelectedItem(item);
    setIsDeleteOpen(true);
  }, []);

  const closeCreate = useCallback(() => {
    setIsCreateOpen(false);
  }, []);

  const closeEdit = useCallback(() => {
    setIsEditOpen(false);
  }, []);

  const closeDelete = useCallback(() => {
    setIsDeleteOpen(false);
  }, []);

  return {
    isCreateOpen,
    isEditOpen,
    isDeleteOpen,
    selectedItem,
    openCreate,
    openEdit,
    openDelete,
    closeCreate,
    closeEdit,
    closeDelete,
  };
}
