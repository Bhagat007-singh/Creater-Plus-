import { createContext, useContext, useState, ReactNode } from 'react';

export interface UserPreferences {
  onboarded: boolean;
  niche: string;
  targetAudience: {
    ageGroup: string;
    geography: string;
    language: string;
    interests: string;
  };
  platforms: string[];
}

interface UserContextType {
  preferences: UserPreferences;
  setPreferences: (prefs: UserPreferences) => void;
  updatePreferences: (updates: Partial<UserPreferences>) => void;
}

const defaultPreferences: UserPreferences = {
  onboarded: false,
  niche: '',
  targetAudience: {
    ageGroup: '',
    geography: '',
    language: '',
    interests: '',
  },
  platforms: [],
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);

  const updatePreferences = (updates: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...updates }));
  };

  return (
    <UserContext.Provider value={{ preferences, setPreferences, updatePreferences }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
