import React from 'react';
import { BirthTimePredictionsTab } from './BirthTimePredictionsTab';
import { MonthWisePredictionsTab } from './MonthWisePredictionsTab';
import { VimshottariDashaTab } from './VimshottariDashaTab';
import { CriticalDashaTransitsTab } from './CriticalDashaTransitsTab';
import { TransitsLiveTab } from './TransitsLiveTab';
import { SadeSatiTab } from './SadeSatiTab';
import { PanchangTab } from './PanchangTab';
import { KundaliMatchingTab } from './KundaliMatchingTab';
import { DivisionalChartsTab } from './DivisionalChartsTab';
import { UpayRemediesTab } from './UpayRemediesTab';
import { AstrologySystemsTab } from './AstrologySystemsTab';
import { AstronomicalEphemerisTab } from './AstronomicalEphemerisTab';
import { LifeEventsMattersTab } from './LifeEventsMattersTab';
import { PersonalizedGuidanceTab } from './PersonalizedGuidanceTab';
import { FamilyLineageTab } from './FamilyLineageTab';
import { NumerologyTab } from './NumerologyTab';
import { RealPlanetPositionsTab } from './RealPlanetPositionsTab';
import { CelestialSkyMapWheel } from './CelestialSkyMapWheel';
import { NatalZodiacWheel } from './NatalZodiacWheel';
import { NorthIndianLifeAspectsTab } from './NorthIndianLifeAspectsTab';
import { CommonAstrologicalQueriesTab } from './CommonAstrologicalQueriesTab';
import { PlanetaryEffectsTab } from './PlanetaryEffectsTab';
import { KaalSarpAnalysisTab } from './KaalSarpAnalysisTab';
import { MarkeshTab } from './MarkeshTab';
import { calculatePlanetaryPositions } from '../vedicMath';
import { UserProfile } from '../types';
import { VEDIC_RASIS } from '../data';

interface ContentRendererProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentProfile: UserProfile;
  profiles: UserProfile[];
  handleProfileChange: (id: string) => void;
  handleUpdateProfiles: (updated: UserProfile[]) => void;
  handleSaveProfile?: (profile: UserProfile) => void;
  natalCalc: any;
  natalHouses: any;
  yogas: any;
  ashtakavarga: any;
}

export function ContentRenderer({
  activeTab,
  setActiveTab,
  currentProfile,
  profiles,
  handleProfileChange,
  handleUpdateProfiles,
  handleSaveProfile,
  natalCalc,
  natalHouses,
  yogas,
  ashtakavarga
}: ContentRendererProps) {
  switch (activeTab) {
    case 'birth-predictions':
    case 'kundali':
      return (
        <BirthTimePredictionsTab
          profiles={profiles}
          activeProfileId={currentProfile.id}
          onProfileChange={handleProfileChange}
          onUpdateProfiles={handleUpdateProfiles}
          onSaveProfile={handleSaveProfile}
          onNavigateToMonthWise={() => setActiveTab('monthly-predictions')}
          onNavigateToDasha={() => setActiveTab('vimshottari-dasha')}
        />
      );
    case 'planetary-effects':
    case 'graha-effects':
    case 'planets':
      return (
        <PlanetaryEffectsTab
          activeProfile={currentProfile}
          profiles={profiles}
          natalPlanets={natalCalc?.planets || []}
          natalHouses={natalHouses || []}
          lagnaRasi={natalCalc?.lagnaRasi || 1}
          onNavigateToBirthCharts={() => setActiveTab('birth-predictions')}
          onNavigateToDasha={() => setActiveTab('vimshottari-dasha')}
          onNavigateToUpay={() => setActiveTab('upay-remedies')}
        />
      );
    case 'celestial-wheel':
    case 'wheel': {
      const transitCalc = calculatePlanetaryPositions(
        new Date(),
        currentProfile.latitude || 28.6139,
        currentProfile.longitude || 77.209,
        'Lahiri'
      );
      return (
        <div className="space-y-3">
          <CelestialSkyMapWheel
            livePlanets={transitCalc.planets}
            natalPlanets={natalCalc?.planets || []}
            lagnaRasi={natalCalc?.lagnaRasi || transitCalc.lagnaRasi || 1}
            locationName={currentProfile.place || 'Observation Point'}
          />
        </div>
      );
    }
    case 'monthly-predictions':
      return (
        <MonthWisePredictionsTab
          activeProfileId={currentProfile.id}
          profiles={profiles}
          onNavigateToBirthTime={() => setActiveTab('birth-predictions')}
        />
      );
    case 'north-indian-life':
    case 'sarva-bhavas':
    case 'all-life-aspects':
      return (
        <NorthIndianLifeAspectsTab
          activeProfile={currentProfile}
          profiles={profiles}
          natalPlanets={natalCalc.planets}
          natalHouses={natalHouses}
          lagnaRasi={natalCalc.lagnaRasi}
          onNavigateToGuidance={() => setActiveTab('personalized-guidance')}
          onNavigateToMonthly={() => setActiveTab('monthly-predictions')}
          onNavigateToDasha={() => setActiveTab('vimshottari-dasha')}
          onNavigateToBirthCharts={() => setActiveTab('birth-predictions')}
        />
      );
    case 'life-events':
      return (
        <LifeEventsMattersTab
          activeProfile={currentProfile}
          profiles={profiles}
          natalPlanets={natalCalc.planets}
          natalHouses={natalHouses}
          lagnaRasi={natalCalc.lagnaRasi}
          onNavigateToGuidance={() => setActiveTab('personalized-guidance')}
          onNavigateToMonthly={() => setActiveTab('monthly-predictions')}
          onNavigateToDasha={() => setActiveTab('vimshottari-dasha')}
          onNavigateToNorthIndianLife={() => setActiveTab('north-indian-life')}
        />
      );
    case 'personalized-guidance':
      return (
        <PersonalizedGuidanceTab
          activeProfile={currentProfile}
          profiles={profiles}
          natalPlanets={natalCalc.planets}
          natalHouses={natalHouses}
          lagnaRasi={natalCalc.lagnaRasi}
          onNavigateToLifeEvents={() => setActiveTab('life-events')}
          onNavigateToUpay={() => setActiveTab('upay-remedies')}
          onNavigateToBirthCharts={() => setActiveTab('birth-predictions')}
        />
      );
    case 'vimshottari-dasha':
      return (
        <VimshottariDashaTab
          activeProfileId={currentProfile.id}
          profiles={profiles}
          onNavigateToMonthWise={() => setActiveTab('monthly-predictions')}
          onNavigateToBirthTime={() => setActiveTab('birth-predictions')}
          onNavigateToMilestones={() => setActiveTab('critical-transits')}
        />
      );
    case 'markesh':
      return (
        <MarkeshTab
          activeProfile={currentProfile}
          natalPlanets={natalCalc?.planets || []}
          natalHouses={natalHouses || []}
          lagnaRasi={natalCalc?.lagnaRasi || 1}
          onNavigateToDasha={() => setActiveTab('vimshottari-dasha')}
          onNavigateToUpay={() => setActiveTab('upay-remedies')}
        />
      );
    case 'upay-remedies':
    case 'remedies':
    case 'kundali-remedies':
    case 'dasha-remedies':
    case 'gemstones-rudraksha':
    case 'lalkitab-lifestyle':
    case 'all-remedies':
      return (
        <UpayRemediesTab
          activeProfileId={currentProfile.id}
          profiles={profiles}
          initialDeck={
            activeTab === 'dasha-remedies'
              ? 'dasha'
              : activeTab === 'gemstones-rudraksha'
              ? 'gemstones'
              : activeTab === 'lalkitab-lifestyle'
              ? 'lifestyle'
              : activeTab === 'all-remedies'
              ? 'all'
              : 'kundali'
          }
          onNavigateToDasha={() => setActiveTab('vimshottari-dasha')}
          onNavigateToBirthCharts={() => setActiveTab('birth-predictions')}
        />
      );
    case 'kaalsarp-dosha':
    case 'kaal-sarp':
    case 'kalsarp':
      return (
        <KaalSarpAnalysisTab
          currentProfile={currentProfile}
          natalPlanets={natalCalc?.planets || []}
          natalHouses={natalHouses || []}
          lagnaRasi={natalCalc?.lagnaRasi || 1}
          onNavigateToUpay={() => setActiveTab('kundali-remedies')}
          onNavigateToDasha={() => setActiveTab('vimshottari-dasha')}
        />
      );
    case 'critical-transits':
      return (
        <CriticalDashaTransitsTab
          activeProfileId={currentProfile.id}
          profiles={profiles}
          onNavigateToDasha={() => setActiveTab('vimshottari-dasha')}
          onNavigateToMonthWise={() => setActiveTab('monthly-predictions')}
        />
      );
    case 'astrology-systems':
      return (
        <AstrologySystemsTab
          activeProfile={currentProfile}
          profiles={profiles}
          onProfileChange={handleProfileChange}
        />
      );
    case 'common-queries':
    case 'queries':
    case 'faq':
      return <CommonAstrologicalQueriesTab />;
    case 'divisional-charts':
      return (
        <DivisionalChartsTab
          natalHouses={natalHouses}
          natalPlanets={natalCalc.planets}
          yogas={yogas}
          ashtakavarga={ashtakavarga}
          lagnaRasi={natalCalc.lagnaRasi}
          activeProfile={currentProfile}
        />
      );
    case 'transits':
      return (
        <TransitsLiveTab
          activeProfile={currentProfile}
          natalPlanets={natalCalc.planets}
          natalLagnaRasi={natalCalc.lagnaRasi}
        />
      );
    case 'astronomical-ephemeris':
      return (
        <AstronomicalEphemerisTab
          activeProfile={currentProfile}
          profiles={profiles}
          onProfileChange={handleProfileChange}
        />
      );
    case 'sadesati':
      return (
        <SadeSatiTab
          activeProfileId={currentProfile.id}
          profiles={profiles}
        />
      );
    case 'panchang':
      return (
        <PanchangTab
          activeProfile={currentProfile}
          natalPlanets={natalCalc.planets}
          natalLagnaRasi={natalCalc.lagnaRasi}
        />
      );
    case 'family-lineage':
      return (
        <FamilyLineageTab
          activeProfile={currentProfile}
          profiles={profiles}
          natalPlanets={natalCalc.planets}
          natalHouses={natalHouses}
          lagnaRasi={VEDIC_RASIS[natalCalc.lagnaRasi - 1]?.englishName || 'Aries'}
        />
      );
    case 'compatibility':
      return (
        <KundaliMatchingTab
          activeProfileId={currentProfile.id}
          profiles={profiles}
        />
      );
    case 'numerology':
      return (
        <NumerologyTab activeProfile={currentProfile} />
      );
    case 'real-planets':
      return (
        <RealPlanetPositionsTab
          activeProfile={currentProfile}
          profiles={profiles}
        />
      );
    case 'natal-chart':
      return (
        <div className="flex justify-center p-4">
          <NatalZodiacWheel
            planets={natalCalc?.planets || []}
            houses={natalHouses || []}
            lagnaRasi={natalCalc?.lagnaRasi || 1}
          />
        </div>
      );
    default:
      return null;
  }
}
