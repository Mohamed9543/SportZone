import React from 'react';
import { Redirect, Slot } from 'expo-router';
import { useAdminAuth } from '../../src/context/AdminAuthContext';
import AdminLayout from '../../src/components/admin/AdminLayout';

// Équivalent de <ProtectedRoute><AdminLayout/></ProtectedRoute> : sans session admin → /login.
export default function AdminGroupLayout() {
  const { admin, loading } = useAdminAuth();
  if (loading) return null;
  if (!admin) return <Redirect href="/login" />;
  return (
    <AdminLayout>
      <Slot />
    </AdminLayout>
  );
}
