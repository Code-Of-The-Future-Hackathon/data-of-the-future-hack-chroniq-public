import { useState } from 'react';
import { PersonalInfo } from '../App';
import { ArrowRight, ClipboardList } from 'lucide-react';

type PersonalQuestionnaireProps = {
  userName: string;
  onComplete: (personalInfo: PersonalInfo) => void;
};

const TRIGGERS_OPTIONS = [
  'Stress',
  'Social situations',
  'After meals',
  'With coffee',
  'When alone',
  'At work',
  'With certain people',
  'Boredom',
  'Anxiety',
  'Celebrations'
];

const GOALS_OPTIONS = [
  'Better health',
  'Save money',
  'Be a role model',
  'Improve fitness',
  'Live longer',
  'Better appearance',
  'Prove to myself',
  'Family pressure',
  'Medical reasons',
  'Better quality of life'
];

export function PersonalQuestionnaire({ userName, onComplete }: PersonalQuestionnaireProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<PersonalInfo>({
    occupation: '',
    relationshipStatus: '',
    hasChildren: '',
    stressLevel: '',
    sleepQuality: '',
    exerciseFrequency: '',
    supportSystem: '',
    previousAttempts: '',
    triggers: [],
    goals: []
  });

  const toggleTrigger = (trigger: string) => {
    setFormData(prev => ({
      ...prev,
      triggers: prev.triggers?.includes(trigger)
        ? prev.triggers.filter(t => t !== trigger)
        : [...(prev.triggers || []), trigger]
    }));
  };

  const toggleGoal = (goal: string) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals?.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : [...(prev.goals || []), goal]
    }));
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete(formData);
    }
  };

  const isStepValid = () => {
    if (currentStep === 1) {
      return formData.occupation && formData.relationshipStatus && formData.hasChildren;
    }
    if (currentStep === 2) {
      return formData.stressLevel && formData.sleepQuality && formData.exerciseFrequency && formData.supportSystem;
    }
    if (currentStep === 3) {
      return formData.previousAttempts && formData.triggers && formData.triggers.length > 0 && formData.goals && formData.goals.length > 0;
    }
    return false;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4">
            <ClipboardList className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl mb-2">Let's Get to Know You, {userName}</h2>
          <p className="text-gray-600">This helps us match you with the right support community and personalize your experience</p>
        </div>

        <div className="flex gap-2 mb-6">
          {[1, 2, 3].map((step) => (
            <div
              key={step}
              className={`flex-1 h-2 rounded-full ${
                step <= currentStep ? 'bg-blue-500' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>

        <div className="space-y-6">
          {currentStep === 1 && (
            <>
              <h3 className="text-lg mb-4">Personal Background</h3>
              
              <div>
                <label className="block mb-2">What's your occupation?</label>
                <input
                  type="text"
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Teacher, Engineer, Student"
                />
              </div>

              <div>
                <label className="block mb-2">Relationship status</label>
                <select
                  value={formData.relationshipStatus}
                  onChange={(e) => setFormData({ ...formData, relationshipStatus: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select...</option>
                  <option value="single">Single</option>
                  <option value="relationship">In a relationship</option>
                  <option value="married">Married</option>
                  <option value="divorced">Divorced</option>
                  <option value="prefer-not-say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label className="block mb-2">Do you have children?</label>
                <select
                  value={formData.hasChildren}
                  onChange={(e) => setFormData({ ...formData, hasChildren: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select...</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                  <option value="prefer-not-say">Prefer not to say</option>
                </select>
              </div>
            </>
          )}

          {currentStep === 2 && (
            <>
              <h3 className="text-lg mb-4">Lifestyle & Wellbeing</h3>
              
              <div>
                <label className="block mb-2">How would you rate your stress level?</label>
                <div className="grid grid-cols-5 gap-2">
                  {['Very Low', 'Low', 'Moderate', 'High', 'Very High'].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFormData({ ...formData, stressLevel: level })}
                      className={`py-2 px-3 rounded-lg border-2 transition-all text-sm ${
                        formData.stressLevel === level
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block mb-2">How's your sleep quality?</label>
                <select
                  value={formData.sleepQuality}
                  onChange={(e) => setFormData({ ...formData, sleepQuality: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select...</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                  <option value="very-poor">Very Poor</option>
                </select>
              </div>

              <div>
                <label className="block mb-2">How often do you exercise?</label>
                <select
                  value={formData.exerciseFrequency}
                  onChange={(e) => setFormData({ ...formData, exerciseFrequency: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select...</option>
                  <option value="daily">Daily</option>
                  <option value="several-times-week">Several times a week</option>
                  <option value="once-week">Once a week</option>
                  <option value="rarely">Rarely</option>
                  <option value="never">Never</option>
                </select>
              </div>

              <div>
                <label className="block mb-2">Do you have a support system?</label>
                <select
                  value={formData.supportSystem}
                  onChange={(e) => setFormData({ ...formData, supportSystem: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select...</option>
                  <option value="strong">Strong - Family & friends are very supportive</option>
                  <option value="moderate">Moderate - Some support available</option>
                  <option value="limited">Limited - Not much support</option>
                  <option value="none">None - Doing this alone</option>
                </select>
              </div>
            </>
          )}

          {currentStep === 3 && (
            <>
              <h3 className="text-lg mb-4">Your Journey</h3>
              
              <div>
                <label className="block mb-2">Have you tried quitting before?</label>
                <select
                  value={formData.previousAttempts}
                  onChange={(e) => setFormData({ ...formData, previousAttempts: e.target.value })}
                  className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select...</option>
                  <option value="never">Never tried before</option>
                  <option value="once">Once</option>
                  <option value="2-3">2-3 times</option>
                  <option value="4-5">4-5 times</option>
                  <option value="many">Many times</option>
                </select>
              </div>

              <div>
                <label className="block mb-2">What triggers your habit? (Select all that apply)</label>
                <div className="grid grid-cols-2 gap-2">
                  {TRIGGERS_OPTIONS.map((trigger) => (
                    <button
                      key={trigger}
                      type="button"
                      onClick={() => toggleTrigger(trigger)}
                      className={`py-2 px-3 rounded-lg border-2 transition-all text-sm text-left ${
                        formData.triggers?.includes(trigger)
                          ? 'border-purple-500 bg-purple-50 text-purple-700'
                          : 'border-gray-200 hover:border-purple-300'
                      }`}
                    >
                      {trigger}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block mb-2">What are your main goals? (Select all that apply)</label>
                <div className="grid grid-cols-2 gap-2">
                  {GOALS_OPTIONS.map((goal) => (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleGoal(goal)}
                      className={`py-2 px-3 rounded-lg border-2 transition-all text-sm text-left ${
                        formData.goals?.includes(goal)
                          ? 'border-green-500 bg-green-50 text-green-700'
                          : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      {goal}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex gap-3 mt-8">
          {currentStep > 1 && (
            <button
              onClick={() => setCurrentStep(currentStep - 1)}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all"
            >
              Back
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={!isStepValid()}
            className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-4 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {currentStep === 3 ? 'Complete' : 'Next'}
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
