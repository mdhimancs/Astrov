import React, { useState } from 'react';
import { UserProfile } from '../types';
import {
  calculatePlanetaryPositions,
  calculateBhriguAndLalKitab,
} from '../vedicMath';
import { BhriguLalKitabSection } from './BhriguLalKitabSection';
import { JaiminiSection } from './JaiminiSection';
import { KpSystemSection } from './KpSystemSection';
import { NandiNadiSection } from './NandiNadiSection';
import { VedicCosmologySection } from './VedicCosmologySection';
import { TajikaSection } from './TajikaSection';

interface AstrologySystemsTabProps {
  activeProfile?: UserProfile;
  profiles: UserProfile[];
  onProfileChange?: (id: string) => void;
}

export type AstrologySystemId =
  | 'bhrigu'
  | 'lalkitab'
  | 'jaimini'
  | 'kp'
  | 'nadi'
  | 'cosmology'
  | 'tajika';

interface AstrologySystemMeta {
  id: AstrologySystemId;
  name: string;
  hindiTitle: string;
  tradition: string;
  accuracyHighlight: string;
  description: string;
}

const ASTROLOGY_SYSTEMS: AstrologySystemMeta[] = [
  {
    id: 'bhrigu',
    name: 'Bhrigu Samhita',
    hindiTitle: 'भृगु संहिता',
    tradition: 'Maharishi Bhrigu',
    accuracyHighlight: 'Past-Life Karma & Destiny Milestones',
    description:
      'Classical compendium decoding past-birth karmic patterns and key destiny milestones.',
  },
  {
    id: 'lalkitab',
    name: 'Lal Kitab',
    hindiTitle: 'लाल किताब',
    tradition: '1939–1952 Farman Tradition',
    accuracyHighlight: 'Practical Upay & Karmic Debts',
    description:
      'House-matrix remedial astrology identifying karmic debts and simple lifestyle Upayas.',
  },
  {
    id: 'jaimini',
    name: 'Jaimini Sutras',
    hindiTitle: 'जैमिनी सूत्र',
    tradition: 'Maharishi Jaimini',
    accuracyHighlight: 'Chara Karakas & Arudha Padas',
    description:
      'Sign-based system using Chara Karakas (Atmakaraka), Karakamsha Navamsha, and Arudha Padas.',
  },
  {
    id: 'kp',
    name: 'KP System',
    hindiTitle: 'कृष्णमूर्ति पद्धति',
    tradition: 'Prof. K.S. Krishnamurti',
    accuracyHighlight: 'Cuspal Sub-Lords & Event Timing',
    description:
      'Stellar system using unequal Placidus house cusps and Sub-Lords for concrete event confirmation.',
  },
  {
    id: 'nadi',
    name: 'Nandi Nadi',
    hindiTitle: 'नन्दि नाडी',
    tradition: 'Sage Nandi Lineage',
    accuracyHighlight: 'Directional Trines & Conjunctions',
    description:
      'Decodes life events through planetary clusters across directional trines (East, South, West, North).',
  },
  {
    id: 'cosmology',
    name: 'Vedic Cosmology',
    hindiTitle: 'वैदिक ब्रह्माण्ड व सर्वतोभद्र',
    tradition: 'Jyotish Siddhanta & Kalachakra',
    accuracyHighlight: 'Tattvas, Vedha & 28 Nakshatras',
    description:
      'Maps elemental balance (Tattvas), Vedha sensitive stars, and the 28-Nakshatra Abhijit framework.',
  },
  {
    id: 'tajika',
    name: 'Tajika Varshaphal',
    hindiTitle: 'ताजिक वर्षफल',
    tradition: 'Tajik Neelakanthi',
    accuracyHighlight: 'Annual Solar Return & Sahams',
    description:
      'Annual solar return forecast using Muntha progression, Varshesha lord, and Tajik Sahams.',
  },
];

export function AstrologySystemsTab({
  activeProfile,
  profiles,
  onProfileChange,
}: AstrologySystemsTabProps) {
  const [selectedSystem, setSelectedSystem] = useState<AstrologySystemId>('bhrigu');

  const seekerName = activeProfile?.name || 'Munish Sharma';
  const birthDate = activeProfile?.birthDate || '1990-05-18';
  const birthTime = activeProfile?.birthTime || '07:30';
  const lat = activeProfile?.latitude ?? 28.6139;
  const lng = activeProfile?.longitude ?? 77.2090;
  const tz = activeProfile?.timezone ?? 5.5;

  // Planetary Calculation for Seeker
  const natalCalc = React.useMemo(() => {
    const dateObj = new Date(`${birthDate}T${birthTime}:00`);
    return calculatePlanetaryPositions(dateObj, lat, lng);
  }, [birthDate, birthTime, lat, lng]);

  const activeMeta = ASTROLOGY_SYSTEMS.find((s) => s.id === selectedSystem) || ASTROLOGY_SYSTEMS[0];

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      {/* Header */}
      <div className="pb-3 border-b border-stone-200">
        <h2 className="font-vedic font-bold text-stone-950 text-[18px]">
          Astrology Systems &amp; Cosmology
        </h2>
        <p className="text-[13px] text-stone-600">
          Classical traditions complementing Parashari Jyotish for karmic, remedial, and timing insights ({seekerName})
        </p>
      </div>

      {/* Folder-style 7 Systems Tabs */}
      <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto">
        {ASTROLOGY_SYSTEMS.map((system) => {
          const isSelected = system.id === selectedSystem;
          return (
            <button
              key={system.id}
              type="button"
              onClick={() => setSelectedSystem(system.id)}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {system.name}
            </button>
          );
        })}
      </div>

      {/* Plain Synopsis Line */}
      <p className="text-[13.5px] text-stone-700 leading-relaxed">
        <strong className="text-stone-950">
          {activeMeta.name} ({activeMeta.hindiTitle}) — {activeMeta.tradition}:
        </strong>{' '}
        {activeMeta.description} ({activeMeta.accuracyHighlight})
      </p>

      {/* Active System Content */}
      <div>
        {selectedSystem === 'bhrigu' && (
          <BhriguLalKitabSection
            data={calculateBhriguAndLalKitab(natalCalc.lagnaRasi, natalCalc.planets)}
            seekerName={seekerName}
            forcedView="bhrigu"
          />
        )}

        {selectedSystem === 'lalkitab' && (
          <BhriguLalKitabSection
            data={calculateBhriguAndLalKitab(natalCalc.lagnaRasi, natalCalc.planets)}
            seekerName={seekerName}
            forcedView="lalkitab"
          />
        )}

        {selectedSystem === 'jaimini' && (
          <JaiminiSection
            lagnaRasi={natalCalc.lagnaRasi}
            planets={natalCalc.planets}
            seekerName={seekerName}
          />
        )}

        {selectedSystem === 'kp' && (
          <KpSystemSection
            lagnaRasi={natalCalc.lagnaRasi}
            lagnaDeg={15}
            planets={natalCalc.planets}
            seekerName={seekerName}
          />
        )}

        {selectedSystem === 'nadi' && (
          <NandiNadiSection
            planets={natalCalc.planets}
            seekerName={seekerName}
          />
        )}

        {selectedSystem === 'cosmology' && (
          <VedicCosmologySection
            natalMoonRasi={natalCalc.moonRasi}
            natalMoonDeg={natalCalc.moonDeg}
            natalNakshatra={natalCalc.nakshatra}
            planets={natalCalc.planets}
            seekerName={seekerName}
          />
        )}

        {selectedSystem === 'tajika' && (
          <TajikaSection
            birthDate={birthDate}
            lagnaRasi={natalCalc.lagnaRasi}
            planets={natalCalc.planets}
            seekerName={seekerName}
          />
        )}
      </div>
    </div>
  );
}
