import React from 'react';
import { Guest, FloorPlanElement } from '../../types';

export interface FloorPlanGuestSidebarProps {
  guests?: Guest[];
  elements?: FloorPlanElement[];
  onUnassignGuest?: (guestId: string) => void;
  onDragStartGuest?: (g: any) => void;
  onDragEndGuest?: () => void;
  onFocusTable?: (elemId: any) => void;
  activeTableId?: string | null;
  onAssignGuestToTable?: (guestId: string, tableId: string) => void;
  className?: string;
}

export const FloorPlanGuestSidebar: React.FC<FloorPlanGuestSidebarProps> = ({
  guests = [],
  elements = [],
  onUnassignGuest,
  onDragStartGuest,
  onDragEndGuest,
  onFocusTable,
}) => {
  return (
    <div className="p-4 text-xs text-gray-600 overflow-y-auto h-full">
      <div className="font-bold text-gray-800 mb-2">Lista de Invitados ({guests.length})</div>
      <div className="space-y-1.5">
        {guests.map((g) => (
          <div
            key={g.id}
            draggable
            onDragStart={() => onDragStartGuest?.(g)}
            onDragEnd={() => onDragEndGuest?.()}
            className="p-2 bg-white rounded-xl shadow-xs border border-gray-200 cursor-grab flex items-center justify-between hover:border-gray-300"
          >
            <span className="truncate text-gray-800 font-medium">{g.fullName}</span>
            {g.assignedTable ? (
              <span className="text-[10px] px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md font-semibold shrink-0 ml-1">
                {g.assignedTable}
              </span>
            ) : (
              <span className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-500 rounded-md shrink-0 ml-1">
                Sin mesa
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

