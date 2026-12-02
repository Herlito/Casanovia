import React from 'react';
import { useWedding } from '../../context/WeddingContext';
import { useSyncedInvitationDesign } from '../../hooks/useSyncedInvitationDesign';
import { SyncedInvitationHero } from './SyncedInvitationHero';
import { createDefaultWebInvitationDocument } from '../../WeddingCraft/lib/defaultWebTemplate';

export const HeroCountdown: React.FC = () => {
  const { settings, activeWedding, activeWeddingId } = useWedding();

  const targetEventId = activeWedding?.id || activeWeddingId || (settings as any)?.id || 'demo_event';

  const isCivilOnly = settings.hasReligiousCeremony === false;
  const receptionName = settings.receptionVenue?.name?.trim();
  const ceremonyName = settings.ceremonyVenue?.name?.trim();
  const targetVenue = receptionName ? settings.receptionVenue : (isCivilOnly ? settings.receptionVenue : settings.ceremonyVenue);
  const venueName = receptionName || ceremonyName || targetVenue?.name || 'Fundo Paraíso';

  const brideFirstName = (settings.brideName ? settings.brideName.split(' ')[0] : settings.coupleNames?.split('&')[0]?.trim()) || 'Erika';
  const groomFirstName = (settings.groomName ? settings.groomName.split(' ')[0] : settings.coupleNames?.split('&')[1]?.trim()) || 'Yemar';

  const fallbackData = {
    eventId: targetEventId,
    coupleNames: [brideFirstName, groomFirstName] as [string, string],
    eventDate: settings.weddingDate,
    venueName: venueName,
    venueAddress: targetVenue?.address,
    romanticQuote: settings.romanticQuote,
    receptionVenue: settings.receptionVenue,
    ceremonyVenue: settings.ceremonyVenue,
    publishedDesign: activeWedding?.weddingCraftDesign || (settings as any)?.weddingCraftDesign,
  };

  const { document: syncedDesign, isLoading } = useSyncedInvitationDesign(targetEventId, fallbackData);

  // 1. Clean loading state displaying only Casanovia logo without box, frames, or shadows
  if (isLoading) {
    return (
      <div className="w-full min-h-[500px] flex items-center justify-center py-12 px-4">
        <img
          src="/casanovia.svg"
          alt="Casanovia Logo"
          className="w-[180px] sm:w-[240px] h-auto object-contain"
        />
      </div>
    );
  }

  // 2. Direct resolution of invitation document without brief warning message flashes
  const effectiveDesign = syncedDesign || activeWedding?.weddingCraftDesign || (settings as any)?.weddingCraftDesign || createDefaultWebInvitationDocument({
    eventId: targetEventId,
    coupleNames: [brideFirstName, groomFirstName],
    eventDate: settings.weddingDate,
    venueName: venueName,
    romanticQuote: settings.romanticQuote
  });

  return (
    <SyncedInvitationHero
      document={effectiveDesign}
    />
  );
};

