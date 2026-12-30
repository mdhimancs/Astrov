import React, { useMemo } from 'react';
import { UserProfile } from '../types';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface NumerologyMeaning {
  analysis: string;
  prediction: string;
  suggestion: string;
}

const NUMEROLOGY_MEANINGS: Record<number, NumerologyMeaning> = {
  1: { analysis: 'Driven, independent, and pioneering.', prediction: 'Success through bold action and leadership.', suggestion: 'Cultivate patience and teamwork.' },
  2: { analysis: 'Diplomatic, harmonious, and intuitive.', prediction: 'Growth through partnerships and collaboration.', suggestion: 'Develop self-confidence.' },
  3: { analysis: 'Creative, expressive, and optimistic.', prediction: 'Opportunities in communication and arts.', suggestion: 'Focus and finish what you start.' },
  4: { analysis: 'Stable, methodical, and hardworking.', prediction: 'Solid long-term achievements.', suggestion: 'Remain flexible to change.' },
  5: { analysis: 'Adventurous, versatile, and freedom-loving.', prediction: 'Exciting travel and unexpected changes.', suggestion: 'Focus your energy to avoid restlessness.' },
  6: { analysis: 'Nurturing, responsible, and caring.', prediction: 'Fulfillment through family and service.', suggestion: 'Avoid over-burdening yourself.' },
  7: { analysis: 'Introspective, analytical, and spiritual.', prediction: 'Deep wisdom and intellectual breakthroughs.', suggestion: 'Share your knowledge with others.' },
  8: { analysis: 'Ambitious, authoritative, and successful.', prediction: 'Mastery over material and financial affairs.', suggestion: 'Balance work with personal integrity.' },
  9: { analysis: 'Humanitarian, compassionate, and selfless.', prediction: 'Completion of cycles and broad influence.', suggestion: 'Let go of past grievances.' },
};

interface NumerologyTabProps {
  activeProfile?: UserProfile;
}

export function NumerologyTab({ activeProfile }: NumerologyTabProps) {
  const calculations = useMemo(() => {
    if (!activeProfile) return null;

    const name = activeProfile.name.toLowerCase().replace(/[^a-z]/g, '');
    const dob = activeProfile.birthDate.replace(/-/g, '');

    const reduceToSingleDigit = (n: number): number => {
      while (n > 9) {
        n = n.toString().split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
      }
      return n;
    };

    const lifePath = reduceToSingleDigit(
      dob.split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0)
    );

    const expression = reduceToSingleDigit(
      name.split('').reduce((acc, char) => acc + (char.charCodeAt(0) - 96), 0)
    );

    const soulUrge = reduceToSingleDigit(
      name.split('').reduce((acc, char) => {
        if ('aeiou'.includes(char)) {
          return acc + (char.charCodeAt(0) - 96);
        }
        return acc;
      }, 0)
    );

    return { lifePath, expression, soulUrge };
  }, [activeProfile]);

  if (!activeProfile || !calculations) {
    return (
      <div className="bg-white rounded-xl border border-stone-200 p-5 text-[13.5px] text-stone-600">
        Please select a profile to view numerology analysis.
      </div>
    );
  }

  const rows = [
    { title: 'Life Path Number', number: calculations.lifePath, details: NUMEROLOGY_MEANINGS[calculations.lifePath] },
    { title: 'Expression Number', number: calculations.expression, details: NUMEROLOGY_MEANINGS[calculations.expression] },
    { title: 'Soul Urge Number', number: calculations.soulUrge, details: NUMEROLOGY_MEANINGS[calculations.soulUrge] },
  ];

  const chartData = [
    { subject: 'Life Path', A: calculations.lifePath * 10, fullMark: 90 },
    { subject: 'Expression', A: calculations.expression * 10, fullMark: 90 },
    { subject: 'Soul Urge', A: calculations.soulUrge * 10, fullMark: 90 },
  ];

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      <div>
        <h2 className="font-vedic font-bold text-[18px] text-stone-950">
          Vedic Numerology Analysis
        </h2>
        <p className="text-[13px] text-stone-600 mt-0.5">
          Life Path, Expression, and Soul Urge blueprint calculated for {activeProfile.name}.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="py-2 px-3">Core Number</th>
                <th className="py-2 px-3">Value</th>
                <th className="py-2 px-3">Analysis</th>
                <th className="py-2 px-3">Prediction</th>
                <th className="py-2 px-3">Suggestion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {rows.map((r) => (
                <tr key={r.title} className="hover:bg-stone-50/70">
                  <td className="py-3 px-3 font-semibold text-stone-950 whitespace-nowrap">{r.title}</td>
                  <td className="py-3 px-3 font-vedic font-bold text-[18px] text-[#9E2A33] whitespace-nowrap">
                    {r.number}
                  </td>
                  <td className="py-3 px-3 text-stone-700 leading-relaxed min-w-[150px]">{r.details.analysis}</td>
                  <td className="py-3 px-3 text-stone-700 leading-relaxed min-w-[160px]">{r.details.prediction}</td>
                  <td className="py-3 px-3 text-stone-700 leading-relaxed min-w-[150px]">{r.details.suggestion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border border-stone-200 rounded-lg p-4 flex flex-col items-center bg-[#FAF8F5]">
          <h3 className="font-vedic font-bold text-[15px] text-stone-950 mb-2">
            Influence Map
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={chartData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis angle={30} domain={[0, 90]} />
              <Radar name="Influence" dataKey="A" stroke="#C4554D" fill="#E88B81" fillOpacity={0.55} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
