import React, { createContext, useContext, useState } from 'react';

export interface CompareCollegeItem {
  id: string;
  name: string;
  city?: string | null;
  state?: string | null;
  category?: string | null;
}

interface CompareContextType {
  items: CompareCollegeItem[];
  notice: string | null;
  clearNotice: () => void;
  isSelected: (id: string) => boolean;
  toggleCompare: (college: CompareCollegeItem) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

const MAX_COMPARE = 3;

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CompareCollegeItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const isSelected = (id: string) => items.some((c) => String(c.id) === String(id));

  const toggleCompare = (college: CompareCollegeItem) => {
    const collegeId = String(college.id);
    if (isSelected(collegeId)) {
      setItems((prev) => prev.filter((c) => String(c.id) !== collegeId));
      setNotice(null);
      return;
    }

    if (items.length >= MAX_COMPARE) {
      setNotice('You can compare up to 3 colleges at a time. Remove one to add another.');
      return;
    }

    setItems((prev) => [...prev, { ...college, id: collegeId }]);
    setNotice(null);
  };

  const removeCompare = (id: string) => {
    setItems((prev) => prev.filter((c) => String(c.id) !== String(id)));
    setNotice(null);
  };

  const clearCompare = () => {
    setItems([]);
    setNotice(null);
  };

  const clearNotice = () => setNotice(null);

  return (
    <CompareContext.Provider
      value={{ items, notice, clearNotice, isSelected, toggleCompare, removeCompare, clearCompare }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used within CompareProvider');
  }
  return ctx;
};
