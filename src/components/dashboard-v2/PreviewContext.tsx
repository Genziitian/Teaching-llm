'use client';

import { createContext, useContext } from 'react';

export const DashboardPreviewContext = createContext(false);

export function useDashboardPreview() {
  return useContext(DashboardPreviewContext);
}
