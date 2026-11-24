import React, { useState, useEffect } from 'react';
import { User, X, Check, Trash2, MapPin, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';
import { PlaceOfBirthInput, PlaceValue } from './PlaceOfBirthInput';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile?: UserProfile;
  profiles: UserProfile[];
  onSaveProfile: (profile: UserProfile) => void;
  onDeleteProfile?: (id: string) => void;
  onSelectProfile?: (id: string) => void;
}

export function ProfileModal({
  isOpen,
  onClose,
  currentProfile,
  profiles,
  onSaveProfile,
  onDeleteProfile,
  onSelectProfile,
}: ProfileModalProps) {
  const [modalMode, setModalMode] = useState<'list' | 'edit' | 'add'>('list');
  const [editingProfileId, setEditingProfileId] = useState<string | null>(null);

  // Form states
  const [formName, setFormName] = useState('');
  const [formBirthDate, setFormBirthDate] = useState('1990-05-18');
  const [formBirthTime, setFormBirthTime] = useState('07:30');
  const [formGender, setFormGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [formLabel, setFormLabel] = useState('Primary');
  const [formNotes, setFormNotes] = useState('');
  const [formPlace, setFormPlace] = useState<PlaceValue>({
    name: 'New Delhi, India',
    lat: 28.6139,
    lng: 77.2090,
    tz: 5.5,
  });

  const handleStartAdd = () => {
    setModalMode('add');
    setEditingProfileId(null);
    setFormName('');
    setFormBirthDate('1995-01-01');
    setFormBirthTime('12:00');
    setFormGender('Male');
    setFormLabel(`Profile ${profiles.length + 1}`);
    setFormNotes('');
    setFormPlace({
      name: 'New Delhi, India',
      lat: 28.6139,
      lng: 77.2090,
      tz: 5.5,
    });
  };

  const handleStartEdit = (profile: UserProfile) => {
    setModalMode('edit');
    setEditingProfileId(profile.id);
    setFormName(profile.name);
    setFormBirthDate(profile.birthDate);
    setFormBirthTime(profile.birthTime);
    setFormGender((profile.gender as any) || 'Male');
    setFormLabel(profile.label || '');
    setFormNotes(profile.notes || '');
    setFormPlace({
      name: profile.place,
      lat: profile.latitude ?? 28.6139,
      lng: profile.longitude ?? 77.2090,
      tz: profile.timezone ?? 5.5,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const idToUse =
      modalMode === 'edit' && editingProfileId
        ? editingProfileId
        : `profile-${Date.now()}`;

    const updatedProfile: UserProfile = {
      id: idToUse,
      label: formLabel.trim() || 'Profile',
      name: formName.trim(),
      birthDate: formBirthDate,
      birthTime: formBirthTime,
      place: formPlace.name,
      latitude: formPlace.lat,
      longitude: formPlace.lng,
      timezone: formPlace.tz,
      gender: formGender,
      notes: formNotes.trim(),
      updatedAt: new Date().toISOString(),
    };

    onSaveProfile(updatedProfile);
    if (onSelectProfile) {
      onSelectProfile(updatedProfile.id);
    }
    setModalMode('list');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-xl border border-amber-300 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto z-50 text-stone-900 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-3 border-b border-amber-200/80 bg-gradient-to-r from-amber-50/90 via-[#FAF8F5] to-amber-50/70 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-7 h-7 rounded-md bg-amber-600 text-white flex items-center justify-center font-bold shadow-2xs">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-vedic font-black text-stone-950 text-[15px] leading-tight">
                {modalMode === 'list'
                  ? 'Seeker Profiles Management'
                  : modalMode === 'add'
                  ? 'Create New Seeker Profile'
                  : 'Edit Seeker Birth Profile'}
              </h3>
              <p className="text-[11px] text-stone-500">
                Persistent across browser reloads &amp; feature calculations
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-stone-400 hover:text-stone-800 hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content based on mode */}
        {modalMode === 'list' ? (
          <div className="p-3 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-bold text-stone-700">
                Existing Profiles ({profiles.length})
              </span>
              <button
                type="button"
                onClick={handleStartAdd}
                className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[11.5px] font-bold flex items-center space-x-1 cursor-pointer transition-colors shadow-2xs"
              >
                <span>+ Add Profile</span>
              </button>
            </div>

            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {profiles.map((p) => {
                const isActive = p.id === currentProfile?.id;
                return (
                  <div
                    key={p.id}
                    className={`rounded-lg border p-2 flex items-center justify-between gap-2 transition-all ${
                      isActive
                        ? 'bg-amber-50/90 border-amber-400 ring-1 ring-amber-300'
                        : 'bg-[#FAF8F5] border-stone-200 hover:border-amber-300'
                    }`}
                  >
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => {
                        onSelectProfile?.(p.id);
                        onClose();
                      }}
                    >
                      <div className="flex items-center space-x-1.5">
                        <span className="font-vedic font-bold text-stone-950 text-[13px] truncate">
                          {p.name}
                        </span>
                        {p.label && (
                          <span className="px-1.5 py-0.2 rounded text-[9.5px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                            {p.label}
                          </span>
                        )}
                        {isActive && (
                          <span className="text-[9.5px] text-emerald-700 font-bold ml-1">
                            (Active)
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-500 mt-0.5 truncate">
                        <span>{p.birthDate} ({p.birthTime})</span> • <span>{p.place}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartEdit(p)}
                        className="px-2 py-0.75 rounded border border-stone-300 bg-white hover:bg-stone-50 text-[11px] font-semibold text-stone-700 cursor-pointer"
                      >
                        Edit
                      </button>
                      {profiles.length > 1 && onDeleteProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Delete profile "${p.name}"?`)) {
                              onDeleteProfile(p.id);
                            }
                          }}
                          className="p-1 rounded text-red-500 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          title="Delete profile"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-3 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-0.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded px-2.5 py-1 text-stone-900 text-[13px] focus:outline-none focus:border-amber-600 focus:bg-white font-medium"
                  placeholder="e.g. Munish Sharma"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-0.5">
                  Profile Label (Optional)
                </label>
                <input
                  type="text"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded px-2.5 py-1 text-stone-900 text-[13px] focus:outline-none focus:border-amber-600 focus:bg-white"
                  placeholder="e.g. Primary, Spouse, Child"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-0.5">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  value={formBirthDate}
                  onChange={(e) => setFormBirthDate(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded px-2.5 py-1 text-stone-900 text-[12.5px] focus:outline-none focus:border-amber-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-0.5">
                  Time of Birth (24h) *
                </label>
                <input
                  type="time"
                  required
                  value={formBirthTime}
                  onChange={(e) => setFormBirthTime(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded px-2.5 py-1 text-stone-900 text-[12.5px] focus:outline-none focus:border-amber-600 focus:bg-white"
                />
              </div>
            </div>

            {/* Place of Birth Input */}
            <div>
              <label className="block text-[11px] font-bold text-stone-700 uppercase mb-0.5">
                Place of Birth (Search City / Town) *
              </label>
              <PlaceOfBirthInput
                id="modal-profile-place"
                value={formPlace.name}
                latitude={formPlace.lat}
                longitude={formPlace.lng}
                timezone={formPlace.tz}
                onChange={(p) => setFormPlace(p)}
                label=""
                placeholder="Search city, town, village..."
                compact
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-0.5">
                  Gender
                </label>
                <select
                  value={formGender}
                  onChange={(e) => setFormGender(e.target.value as any)}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded px-2 py-1 text-stone-900 text-[12.5px] focus:outline-none focus:border-amber-600"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-0.5">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-[#FAF8F5] border border-stone-300 rounded px-2.5 py-1 text-stone-900 text-[12.5px] focus:outline-none focus:border-amber-600"
                  placeholder="e.g. Birth time verified"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-stone-200">
              <button
                type="button"
                onClick={() => setModalMode('list')}
                className="px-3 py-1 rounded border border-stone-300 text-[12px] font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Back to List
              </button>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1 rounded border border-stone-300 text-[12px] font-medium text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white text-[12px] font-bold flex items-center space-x-1 shadow-2xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Profile</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
