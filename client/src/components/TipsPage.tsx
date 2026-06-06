import { ArrowLeft, Lightbulb, Heart, Brain, Activity } from 'lucide-react';

type TipsPageProps = {
  habit: string;
  onBack: () => void;
};

const getTipsForHabit = (habit: string) => {
  const commonTips = [
    {
      icon: Brain,
      title: 'Identify Your Triggers',
      description: 'Keep a journal to track when cravings occur. Understanding your triggers helps you avoid or manage them better.',
      color: 'purple'
    },
    {
      icon: Activity,
      title: 'Stay Active',
      description: 'Physical activity releases endorphins and reduces cravings. Even a 10-minute walk can make a difference.',
      color: 'green'
    },
    {
      icon: Heart,
      title: 'Build a Support System',
      description: 'Share your journey with friends, family, or support groups. You don\'t have to do this alone.',
      color: 'red'
    }
  ];

  const habitLower = habit?.toLowerCase() || '';

  const habitSpecificTips: { [key: string]: any[] } = {
    'smoking': [
      {
        icon: Lightbulb,
        title: 'Use the 4 Ds',
        description: 'Delay, Deep breathe, Drink water, Do something else. This technique helps you get through cravings.',
        color: 'blue'
      },
      {
        icon: Activity,
        title: 'Replace the Habit',
        description: 'Keep healthy snacks like carrots or gum handy. Having something in your mouth can help with oral fixation.',
        color: 'orange'
      }
    ],
    'drinking': [
      {
        icon: Lightbulb,
        title: 'Plan Ahead',
        description: 'Before social events, decide how you\'ll handle drinking situations. Have non-alcoholic alternatives ready.',
        color: 'blue'
      },
      {
        icon: Activity,
        title: 'Find New Rituals',
        description: 'Replace drinking rituals with healthier ones like evening walks or herbal tea.',
        color: 'orange'
      }
    ],
    'overeating': [
      {
        icon: Lightbulb,
        title: 'Mindful Eating',
        description: 'Eat slowly and pay attention to hunger cues. It takes 20 minutes for your brain to register fullness.',
        color: 'blue'
      },
      {
        icon: Activity,
        title: 'Meal Planning',
        description: 'Plan your meals in advance and keep healthy snacks available. Preparation prevents poor choices.',
        color: 'orange'
      }
    ],
    'procrastination': [
      {
        icon: Lightbulb,
        title: 'The 2-Minute Rule',
        description: 'If a task takes less than 2 minutes, do it immediately. This builds momentum and reduces overwhelm.',
        color: 'blue'
      },
      {
        icon: Activity,
        title: 'Break Tasks Down',
        description: 'Divide large tasks into smaller, manageable steps. Focus on starting, not finishing.',
        color: 'orange'
      }
    ],
    'social media': [
      {
        icon: Lightbulb,
        title: 'Set Time Limits',
        description: 'Use app timers to limit daily usage. Schedule specific times for checking social media.',
        color: 'blue'
      },
      {
        icon: Activity,
        title: 'Create Phone-Free Zones',
        description: 'Designate areas (bedroom, dining table) or times where your phone is off-limits.',
        color: 'orange'
      }
    ],
    'default': [
      {
        icon: Lightbulb,
        title: 'Start Small',
        description: 'Don\'t try to change everything at once. Small, consistent steps lead to lasting change.',
        color: 'blue'
      },
      {
        icon: Activity,
        title: 'Celebrate Milestones',
        description: 'Acknowledge your progress, no matter how small. Every day is a victory.',
        color: 'orange'
      }
    ]
  };

  const habitKey = habitLower.includes('smok') ? 'smoking' 
    : habitLower.includes('drink') || habitLower.includes('alcohol') ? 'drinking'
    : habitLower.includes('eat') || habitLower.includes('food') || habitLower.includes('snack') ? 'overeating'
    : habitLower.includes('procrast') ? 'procrastination'
    : habitLower.includes('social') || habitLower.includes('media') || habitLower.includes('phone') ? 'social media'
    : 'default';

  const specific = habitSpecificTips[habitKey] || habitSpecificTips['default'];
  return [...specific, ...commonTips];
};

const colorClasses = {
  purple: 'bg-purple-100 text-purple-600',
  green: 'bg-green-100 text-green-600',
  red: 'bg-red-100 text-red-600',
  blue: 'bg-blue-100 text-blue-600',
  orange: 'bg-orange-100 text-orange-600'
};

export function TipsPage({ habit, onBack }: TipsPageProps) {
  const tips = getTipsForHabit(habit);

  return (
    <div className="min-h-screen pb-24">
      <div className="max-w-4xl mx-auto p-4">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={onBack}
            className="p-2 hover:bg-white rounded-lg transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <h1 className="text-2xl">Personal Tips</h1>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg p-6 mb-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Lightbulb className="w-6 h-6" />
            <h2>Tips for Overcoming {habit}</h2>
          </div>
          <p className="text-blue-100">
            These personalized tips are designed to help you on your journey to overcome {habit.toLowerCase()}.
          </p>
        </div>

        <div className="space-y-4">
          {tips.map((tip, index) => {
            const Icon = tip.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${colorClasses[tip.color as keyof typeof colorClasses]}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-2">{tip.title}</h3>
                    <p className="text-gray-600">{tip.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="mb-4">Daily Affirmations</h3>
          <div className="space-y-3">
            <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg">
              <p className="text-purple-900">💪 I am stronger than my urges</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg">
              <p className="text-blue-900">🌟 Every moment I choose my wellbeing is a victory</p>
            </div>
            <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg">
              <p className="text-green-900">🎯 I am committed to becoming the best version of myself</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
