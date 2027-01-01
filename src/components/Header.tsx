import { Plus } from 'lucide-react';
import type { ActiveTab } from '../types/formation';

interface HeaderProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenAddStudent: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'catalogue', label: 'Formations' },
  { id: 'etudiants', label: 'Étudiants' },
  { id: 'architecture', label: 'Architecture' },
];

export function Header({
  activeTab,
  onTabChange,
  onOpenAddStudent,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E6EC] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1 : Marque seule sur une ligne */}
        <button
          type="button"
          onClick={() => onTabChange('catalogue')}
          className="font-display cursor-pointer text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded"
        >
          FormaMod
        </button>

        {/* Zone 2 : Navigation textuelle épurée */}
        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative cursor-pointer py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 rounded ${
                  isActive
                    ? 'text-[#0F172A]'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#1D4ED8]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3 : Action primaire unique */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAddStudent}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ajouter un étudiant</span>
          </button>
        </div>
      </div>

      {/* Navigation mobile compacte */}
      <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center gap-5 border-t border-[#E2E6EC] px-4 py-2.5 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`cursor-pointer text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-[#1D4ED8] underline underline-offset-4'
                  : 'text-[#64748B]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
