import { create } from 'zustand';

export type Badge = 'MOST_LOVED' | 'FEATURED' | 'NEW_BLOOM' | 'STORYTELLER';
export type Theme = 'SPRING' | 'FANTASY' | 'NIGHT' | 'AUTUMN';

export interface FlowerData {
  userId:       string;
  name:         string;
  flowerColor:  string;
  messageCount: number;
  joinedAt:     string;
  badges:       Badge[];
}

interface GardenState {
  flowers:      FlowerData[];
  sectionName:  string;
  theme:        Theme;
  selectedUser: string | null;
  setGarden:    (data: { flowers: FlowerData[]; section: { name: string; theme: Theme } | null }) => void;
  selectUser:   (userId: string | null) => void;
}

export const useGardenStore = create<GardenState>((set) => ({
  flowers:      [],
  sectionName:  '',
  theme:        'SPRING',
  selectedUser: null,

  setGarden: ({ flowers, section }) =>
    set({
      flowers,
      sectionName: section?.name ?? '',
      theme:       section?.theme ?? 'SPRING',
    }),

  selectUser: (userId) => set({ selectedUser: userId }),
}));
