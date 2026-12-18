import type { DwellingBuildingDetails } from '@house-atlas/shared';
import { Accessibility, KeyRound } from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import {
  SOCIAL_HOUSING,
  accessibilityLabel,
  socialDwellingsDetail,
  socialDwellingsLabel,
} from '../_lib/social-housing-format';
import { MessageGroup } from './message-group';

export function SocialHousingGroup({
  details,
}: {
  details: DwellingBuildingDetails;
}) {
  const { socialHousing } = details;
  if (socialHousing === null) {
    return (
      <MessageGroup
        title={SOCIAL_HOUSING.title}
        message={SOCIAL_HOUSING.missing}
        tone="building"
      />
    );
  }
  const detail = socialDwellingsDetail(
    socialHousing.dwellingCount,
    details.dwellingCount,
  );
  return (
    <div className="space-y-4">
      <CardGroup title={SOCIAL_HOUSING.title} tone="building">
        <FactCard
          icon={KeyRound}
          tone="building"
          label="Nombre"
          value={socialDwellingsLabel(socialHousing.dwellingCount)}
          {...(detail === null ? {} : { detail })}
        />
        <FactCard
          icon={Accessibility}
          tone="building"
          label="Accessibilité"
          value={accessibilityLabel(socialHousing.hasAccessibleDwelling)}
          detail={SOCIAL_HOUSING.accessibilityDetail}
        />
      </CardGroup>
      <p className="text-muted">{SOCIAL_HOUSING.note}</p>
    </div>
  );
}
