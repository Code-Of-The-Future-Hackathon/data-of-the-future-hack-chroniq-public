// @ts-nocheck
import { useState } from 'react';
import { Upload, Sparkles, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../lib/auth';

type AvatarSetupProps = {
  userName: string;
  onComplete: (avatar: string, habit: string, reason: string) => void;
};

const HABITS = [
  'Smoking',
  'Drinking Alcohol',
  'Overeating',
  'Procrastination',
  'Social Media Addiction',
  'Gaming Addiction',
  'Nail Biting',
  'Late Night Snacking',
  'Caffeine Dependency',
  'Excessive Shopping',
  'Negative Self-Talk',
  'Binge Watching',
  'Other'
];

export function AvatarSetup({ userName, onComplete }: AvatarSetupProps) {
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [generatedAvatar, setGeneratedAvatar] = useState<string>('');
  const [habit, setHabit] = useState('');
  const [customHabit, setCustomHabit] = useState('');
  const [reason, setReason] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  type FileInputEvent = {
    target: {
      files?: FileList | null;
    };
  };

  const handlePhotoUpload = (e: FileInputEvent) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    setPhotoFile(file);
    setGeneratedAvatar('');
    setError(null);
  };

  const handleGenerateAvatar = async () => {
    if (!photoFile) {
      setError('Please upload a photo before generating an avatar.');
      return;
    }

    setIsGenerating(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', photoFile);
    formData.append('prompt', `${userName} stylized avatar`);

    try {
      const response = await fetch(`${API_BASE_URL}/cartoonify`, {
        method: 'POST',
        body: formData,
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const message = payload?.error || 'Avatar generation failed.';
        throw new Error(message);
      }

      if (!payload?.avatar) {
        throw new Error('Avatar generation failed.');
      }

      setGeneratedAvatar(payload.avatar as string);
    } catch (generationError) {
      const fallbackMessage = generationError instanceof Error
        ? generationError.message
        : 'Avatar generation failed.';
      setError(fallbackMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  type SubmitEvent = {
    preventDefault: () => void;
  };

  const handleSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    setError(null);
    const finalHabit = habit === 'Other' ? customHabit.trim() : habit;
    const finalAvatar = generatedAvatar || photoPreview || '';
    onComplete(finalAvatar, finalHabit, reason.trim());
  };

  const isOtherSelected = habit === 'Other';
  const isSubmitDisabled =
    !habit ||
    !reason.trim() ||
    (isOtherSelected && !customHabit.trim()) ||
    isGenerating;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl mb-2">Welcome, {userName}! 👋</h2>
          <p className="text-gray-600">Let's personalize your experience</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-3">Upload Your Photo</label>
            <div className="flex flex-col items-center gap-4">
              <label className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-full flex items-center justify-center cursor-pointer hover:border-blue-500 transition-colors overflow-hidden">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <Upload className="w-8 h-8 text-gray-400" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              {photoPreview && !generatedAvatar && (
                <button
                  type="button"
                  onClick={handleGenerateAvatar}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  {isGenerating ? 'Generating...' : 'Generate AI Avatar'}
                </button>
              )}

              {!generatedAvatar && (
                <p className="text-xs text-gray-500 text-center">
                  Prefer not to create an avatar right now? You can skip this step and continue.
                </p>
              )}

              {generatedAvatar && (
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Your AI Avatar</p>
                  <img src={generatedAvatar} alt="Avatar" className="w-32 h-32 rounded-full mx-auto" />
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block mb-2">What habit do you want to stop?</label>
            <select
              value={habit}
              onChange={(e) => setHabit(e.target.value)}
              required
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a habit</option>
              {HABITS.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          {isOtherSelected && (
            <div>
              <label className="block mb-2">Specify your habit</label>
              <input
                type="text"
                value={customHabit}
                onChange={(e) => setCustomHabit(e.target.value)}
                required
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your habit"
              />
            </div>
          )}

          <div>
            <label className="block mb-2">Why do you want to stop this habit?</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              rows={4}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Share your motivation... This will help us support you better"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
            <ArrowRight className="w-5 h-5" />
          </button>
        </form>

        {error && (
          <p className="mt-4 text-center text-sm text-red-500" role="alert">{error}</p>
        )}
      </div>
    </div>
  );
}
