'use client'
import DashboardLayout from '@/components/DashboardLayout'
import ProtectedRoute from '@/components/ProtectedRoute'
import { setupOfflineSync } from '@/lib/utils/syncOffline'
import React, { ReactNode, useEffect } from 'react'


interface Props {
    children: ReactNode
}


const DashboardLayoutComponent = ({ children }: Props) => {
    useEffect(() => {
        setupOfflineSync();
    }, []);
    return (
        <ProtectedRoute>
            <DashboardLayout>
                {children}
            </DashboardLayout>
        </ProtectedRoute>
    )
}

export default DashboardLayoutComponent