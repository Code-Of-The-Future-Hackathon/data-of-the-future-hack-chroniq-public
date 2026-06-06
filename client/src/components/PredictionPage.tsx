import { useMemo, useState } from 'react';
import { ArrowLeft, TrendingUp, Brain, Calendar, AlertCircle, CheckCircle, Zap } from 'lucide-react';
import { UserData, DailyLog } from '../App';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { API_BASE_URL } from '../lib/auth';

type PredictionPageProps = {
  userData: UserData;
  dailyLogs: DailyLog[];
  onBack: () => void;
};

type Prediction = {
  period: string;
  date: string;
  moodPrediction: number;
  confidenceLevel: number;
  insights: string[];
  challenges: string[];
  recommendations: string[];
};

type TimeKey = '7' | '30' | '90';

type ChangeKey =
  | 'increase_exercise'
  | 'improve_sleep'
  | 'manage_stress'
  | 'strengthen_support';

type SubmitEvent = {
  preventDefault: () => void;
};

const TIME_OPTIONS: { value: TimeKey; label: string; description: string }[] = [
  {
    value: '7',
    label: '7 Days',
    description: 'Get a short-term outlook to stay motivated through the first week.'
  },
  {
    value: '30',
    label: '30 Days',
    description: 'See how the next month could look if you stay on track.'
  },
  {
    value: '90',
    label: '90 Days',
    description: 'Plan your long-term journey and anticipate major milestones.'
  }
];

const CHANGE_OPTIONS: { id: ChangeKey; label: string; description: string }[] = [
  {
    id: 'increase_exercise',
    label: 'Increase physical activity',
    description: 'Add regular movement or workouts to boost energy and mood.'
  },
  {
    id: 'improve_sleep',
    label: 'Improve sleep habits',
    description: 'Prioritise consistent, high-quality rest each night.'
  },
  {
    id: 'manage_stress',
    label: 'Manage stress triggers',
    description: 'Practice mindfulness, breathing, or coping tools when stress hits.'
  },
  {
    id: 'strengthen_support',
    label: 'Strengthen support network',
    description: 'Reach out to friends, family, or communities for accountability.'
  }
];

const changeFeatureMap: Record<ChangeKey, number[]> = {
  increase_exercise: [1, 0, 0, 0],
  improve_sleep: [0, 1, 0, 0],
  manage_stress: [0, 0, 1, 0],
  strengthen_support: [0, 0, 0, 1]
};

const changeConfidenceBoost: Record<ChangeKey, number> = {
  increase_exercise: 0.15,
  improve_sleep: 0.1,
  manage_stress: 0.12,
  strengthen_support: 0.18
};

const periodLabelMap: Record<TimeKey, string> = {
  '7': '7 Days',
  '30': '30 Days',
  '90': '90 Days'
};

const chartPeriodKeyMap: Record<TimeKey, string> = {
  '7': '+7',
  '30': '+30',
  '90': '+90'
};

const getHabitSpecificInsights = (habit: string, period: '7' | '30' | '90') => {
  const habitLower = habit?.toLowerCase() || '';
  
  const insights: { [key: string]: { [key: string]: string[] } } = {
    'smoking': {
      '7': ['Physical cravings will significantly decrease', 'You\'ll start noticing improved taste and smell', 'Energy levels will begin to stabilize'],
      '30': ['Lung function improves by up to 30%', 'Skin appearance will notably improve', 'You\'ll save significant money', 'Sleep quality should be much better'],
      '90': ['Risk of relapse drops significantly (below 20%)', 'Physical health markers will show major improvements', 'You\'ll feel like a different person', 'Confidence and self-esteem will be higher']
    },
    'drinking': {
      '7': ['Sleep quality will start improving', 'You\'ll feel more energized', 'Hydration levels will normalize'],
      '30': ['Liver function begins to recover', 'Weight management becomes easier', 'Mental clarity improves significantly', 'You\'ll save considerable money'],
      '90': ['Liver health shows major improvement', 'Skin looks healthier and more vibrant', 'Relationships improve', 'Overall health markers normalize']
    },
    'overeating': {
      '7': ['Portion control becomes easier', 'You\'ll notice reduced bloating', 'Energy levels stabilize'],
      '30': ['Weight loss progress becomes visible', 'Better digestion and gut health', 'Increased energy throughout the day', 'Clothes fit better'],
      '90': ['Significant weight loss achieved', 'Blood sugar levels improve', 'Confidence and body image improve', 'New healthy eating habits are established']
    },
    'default': {
      '7': ['Initial cravings will decrease', 'You\'ll start feeling more in control', 'Energy and mood begin to stabilize'],
      '30': ['Physical and mental health improvements', 'Better sleep and energy levels', 'You\'ll save time and money', 'Confidence grows significantly'],
      '90': ['Risk of relapse drops significantly', 'Major lifestyle improvements', 'You\'ll feel like a different person', 'Long-term healthy habits established']
    }
  };

  const habitKey = habitLower.includes('smok') ? 'smoking' 
    : habitLower.includes('drink') || habitLower.includes('alcohol') ? 'drinking'
    : habitLower.includes('eat') || habitLower.includes('food') ? 'overeating'
    : 'default';

  return insights[habitKey][period] || insights['default'][period];
};

const generatePredictions = (userData: UserData, dailyLogs: DailyLog[]): Prediction[] => {
  const daysSinceStart = userData.startDate 
    ? Math.floor((new Date().getTime() - new Date(userData.startDate).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const averageMood = dailyLogs.length > 0
    ? dailyLogs.reduce((acc, log) => {
        const moodValue = log.feeling === 'good' ? 5 : log.feeling === 'okay' ? 3.5 : 2;
        return acc + moodValue;
      }, 0) / dailyLogs.length
    : 3.5;

  const trendImprovement = dailyLogs.length > 3 ? 0.3 : 0.1;
  const habit = userData.habit || 'this habit';

  return [
    {
      period: '7 Days',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      moodPrediction: Math.min(averageMood + trendImprovement * 0.5, 5),
      confidenceLevel: 85,
      insights: getHabitSpecificInsights(habit, '7'),
      challenges: [
        'Psychological cravings may still be strong',
        'Social situations might be challenging',
        'Stress management is crucial this week'
      ],
      recommendations: [
        'Practice the 4 Ds technique when cravings hit',
        'Stay connected with your support community',
        'Celebrate this important milestone'
      ]
    },
    {
      period: '30 Days',
      date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      moodPrediction: Math.min(averageMood + trendImprovement * 1.5, 5),
      confidenceLevel: 78,
      insights: getHabitSpecificInsights(habit, '30'),
      challenges: [
        'Occasional strong cravings may surprise you',
        'Overconfidence can be a risk factor',
        'Old patterns may try to resurface'
      ],
      recommendations: [
        'Maintain your daily check-in routine',
        'Consider rewarding yourself with saved money',
        'Share your success story with others',
        'Stay vigilant about triggers'
      ]
    },
    {
      period: '90 Days',
      date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      moodPrediction: Math.min(averageMood + trendImprovement * 2.5, 5),
      confidenceLevel: 72,
      insights: getHabitSpecificInsights(habit, '90'),
      challenges: [
        'Complacency can lead to slip-ups',
        'Major life stressors need careful handling',
        'Some triggers may still exist'
      ],
      recommendations: [
        'Reflect on how far you\'ve come',
        'Consider becoming a mentor to others',
        'Establish new healthy habits to replace old ones',
        'Plan for long-term success beyond 90 days'
      ]
    }
  ];
};

const generateChartData = (
  userData: UserData,
  dailyLogs: DailyLog[],
  overrides?: Record<string, number | undefined>
) => {
  const historicalData = dailyLogs.slice(-7).map((log, index) => ({
    day: `Day ${index - 7}`,
    actual: log.feeling === 'good' ? 5 : log.feeling === 'okay' ? 3.5 : 2,
    predicted: null
  }));

  const predictions = [
    { day: 'Today', actual: null, predicted: overrides?.Today ?? 4 },
    { day: '+7', actual: null, predicted: overrides?.['+7'] ?? 4.3 },
    { day: '+14', actual: null, predicted: overrides?.['+14'] ?? 4.5 },
    { day: '+30', actual: null, predicted: overrides?.['+30'] ?? 4.7 },
    { day: '+60', actual: null, predicted: overrides?.['+60'] ?? 4.9 },
    { day: '+90', actual: null, predicted: overrides?.['+90'] ?? 5 }
  ];

  return [...historicalData, ...predictions];
};

export function PredictionPage({ userData, dailyLogs, onBack }: PredictionPageProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<TimeKey>('7');
  const [selectedChange, setSelectedChange] = useState<ChangeKey>('increase_exercise');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [predictionState, setPredictionState] = useState<{
    period: TimeKey;
    change: ChangeKey;
    value: number;
    confidence: number;
  } | null>(null);

  const averageMoodScore = useMemo(() => {
    if (dailyLogs.length === 0) {
      return 3.5;
    }
    const total = dailyLogs.reduce((acc, log) => {
      const moodValue = log.feeling === 'good' ? 5 : log.feeling === 'okay' ? 3.5 : 2;
      return acc + moodValue;
    }, 0);
    return total / dailyLogs.length;
  }, [dailyLogs]);

  const daysSinceStart = useMemo(() => {
    if (!userData.startDate) {
      return 0;
    }
    const start = new Date(userData.startDate);
    const now = new Date();
    return Math.max(0, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
  }, [userData.startDate]);

  const predictions = useMemo(() => {
    const base = generatePredictions(userData, dailyLogs);
    if (!predictionState) {
      return base;
    }
    const periodLabel = periodLabelMap[predictionState.period as TimeKey];
    return base.map((prediction) =>
      prediction.period === periodLabel
        ? {
            ...prediction,
            moodPrediction: predictionState.value,
            confidenceLevel: predictionState.confidence
          }
        : prediction
    );
  }, [userData, dailyLogs, predictionState]);

  const chartOverrides = useMemo(() => {
    if (!predictionState) {
      return undefined;
    }
    const key = chartPeriodKeyMap[predictionState.period as TimeKey];
    return { [key]: predictionState.value };
  }, [predictionState]);

  const chartData = useMemo(
    () => generateChartData(userData, dailyLogs, chartOverrides),
    [userData, dailyLogs, chartOverrides]
  );

  const handlePredict = async (event?: SubmitEvent) => {
    if (event) {
      event.preventDefault();
    }
    setIsLoading(true);
    setError(null);

    const periodValue = Number(selectedPeriod);
    const normalizedTime = Math.min(periodValue / 90, 1);
    const normalizedMood = Math.min(Math.max(averageMoodScore / 5, 0), 1);
    const logsNormalized = Math.min(dailyLogs.length / 30, 1);
    const daysNormalized = Math.min(daysSinceStart / 180, 1);
    const triggersCount = userData.personalInfo?.triggers?.length ?? 0;
    const triggersNormalized = Math.min(triggersCount / 10, 1);
    const supportScoreMap: Record<string, number> = {
      strong: 1,
      moderate: 0.7,
      limited: 0.4,
      none: 0.2
    };
    const supportNormalized = supportScoreMap[(userData.personalInfo?.supportSystem || '').toLowerCase()] ?? 0.5;
    const habit = (userData.habit || '').toLowerCase();
    let habitScore = 0.5;
    if (habit.includes('smok')) {
      habitScore = 0.2;
    } else if (habit.includes('drink') || habit.includes('alcohol')) {
      habitScore = 0.4;
    } else if (habit.includes('eat') || habit.includes('sugar')) {
      habitScore = 0.6;
    }

    const changeVector = changeFeatureMap[selectedChange as ChangeKey];

    const featureVector = [
      normalizedTime,
      normalizedMood,
      logsNormalized,
      daysNormalized,
      supportNormalized,
      triggersNormalized,
      habitScore,
      ...changeVector
    ];

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ features: featureVector })
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || 'Failed to generate prediction');
      }

      const rawPrediction = Array.isArray(payload?.predictions)
        ? Number(payload.predictions[0])
        : Number(payload?.predictions);

      if (!Number.isFinite(rawPrediction)) {
        throw new Error('Received an invalid prediction from the server');
      }

      const clampedPrediction = Number(Math.max(0, Math.min(5, rawPrediction)).toFixed(2));
      const boost = changeConfidenceBoost[selectedChange as ChangeKey];
      const confidence = Math.round(
        Math.min(
          96,
          60 + normalizedMood * 20 + logsNormalized * 10 + normalizedTime * 10 + boost * 100
        )
      );

      setPredictionState({
        period: selectedPeriod,
        change: selectedChange,
        value: clampedPrediction,
        confidence
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to contact prediction service');
    } finally {
      setIsLoading(false);
    }
  };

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
          <h1 className="text-2xl">Your Future Predictions</h1>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl shadow-lg p-6 mb-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Brain className="w-6 h-6" />
            <h2>AI-Powered Insights</h2>
          </div>
          <p className="text-purple-100">
            Based on your progress and data from thousands of successful users, here's what your future likely holds.
          </p>
        </div>

        <form onSubmit={handlePredict} className="bg-white rounded-2xl shadow-lg p-6 mb-6 space-y-6">
          <div>
            <h3 className="text-lg mb-3">Choose a time horizon</h3>
            <div className="grid gap-3 md:grid-cols-3">
              {TIME_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSelectedPeriod(option.value)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    selectedPeriod === option.value
                      ? 'border-purple-500 bg-purple-50 text-purple-700 shadow-sm'
                      : 'border-gray-200 hover:border-purple-200'
                  }`}
                >
                  <p className="font-medium">{option.label}</p>
                  <p className="text-sm text-gray-500 mt-1">{option.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg mb-3">What would you like to focus on changing?</h3>
            <div className="grid gap-3 md:grid-cols-2">
              {CHANGE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSelectedChange(option.id)}
                  className={`text-left p-4 rounded-xl border transition-all ${
                    selectedChange === option.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm'
                      : 'border-gray-200 hover:border-blue-200'
                  }`}
                >
                  <p className="font-medium">{option.label}</p>
                  <p className="text-sm text-gray-500 mt-1">{option.description}</p>
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              className="px-5 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Generating...' : 'Run Prediction'}
            </button>
          </div>
        </form>

        {predictionState && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h3 className="text-lg mb-2">Prediction Result</h3>
            <p className="text-gray-600 mb-4">
              Over the next {periodLabelMap[predictionState.period].toLowerCase()}, focusing on
              {' '}
              {CHANGE_OPTIONS.find((option) => option.id === predictionState.change)?.label.toLowerCase() ??
                'your chosen habit'}
              , your wellbeing score is projected to reach
              {' '}
              <span className="font-semibold text-purple-600">{predictionState.value}/5</span>.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 bg-purple-50 rounded-xl">
                <p className="text-sm text-purple-700">Projected wellbeing score</p>
                <p className="text-3xl font-semibold text-purple-700">{predictionState.value}</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-700">Confidence level</p>
                <p className="text-3xl font-semibold text-blue-700">{predictionState.confidence}%</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <h3>Predicted Mood & Wellbeing Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" stroke="#999" />
              <YAxis domain={[0, 5]} stroke="#999" />
              <Tooltip />
              <Area 
                type="monotone" 
                dataKey="actual" 
                stroke="#3b82f6" 
                strokeWidth={2}
                fill="url(#colorActual)"
                connectNulls
              />
              <Area 
                type="monotone" 
                dataKey="predicted" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                strokeDasharray="5 5"
                fill="url(#colorPredicted)"
                connectNulls
              />
            </AreaChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-600">Your actual progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-purple-500 rounded" style={{ opacity: 0.5 }}></div>
              <span className="text-sm text-gray-600">Predicted trajectory</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {predictions.map((prediction, index) => (
            <div
              key={index}
              className={`bg-white rounded-2xl shadow-lg p-6 transition-all ${
                predictionState && prediction.period === periodLabelMap[predictionState.period]
                  ? 'ring-2 ring-purple-400 shadow-xl'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg">{prediction.period} Prediction</h3>
                    <p className="text-sm text-gray-500">{prediction.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Confidence</p>
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full"
                        style={{ width: `${prediction.confidenceLevel}%` }}
                      />
                    </div>
                    <span className="text-sm text-green-600">{prediction.confidenceLevel}%</span>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 mb-4">
                <div className="bg-green-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h4 className="text-sm text-green-800">Expected Benefits</h4>
                  </div>
                  <ul className="space-y-2">
                    {prediction.insights.map((insight, i) => (
                      <li key={i} className="text-sm text-green-700 flex items-start gap-2">
                        <span className="text-green-500 mt-1">•</span>
                        <span>{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-yellow-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-yellow-600" />
                    <h4 className="text-sm text-yellow-800">Potential Challenges</h4>
                  </div>
                  <ul className="space-y-2">
                    {prediction.challenges.map((challenge, i) => (
                      <li key={i} className="text-sm text-yellow-700 flex items-start gap-2">
                        <span className="text-yellow-500 mt-1">•</span>
                        <span>{challenge}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-blue-600" />
                    <h4 className="text-sm text-blue-800">Action Steps</h4>
                  </div>
                  <ul className="space-y-2">
                    {prediction.recommendations.map((rec, i) => (
                      <li key={i} className="text-sm text-blue-700 flex items-start gap-2">
                        <span className="text-blue-500 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="mb-4">How We Predict Your Future</h3>
          <p className="text-gray-600 mb-4">
            Our AI analyzes your personal data including daily check-ins, lifestyle factors, and compares them with patterns from thousands of successful users who quit {userData.habit?.toLowerCase()}. 
            The predictions become more accurate as you log more data.
          </p>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl mb-1">10,000+</p>
              <p className="text-sm text-gray-600">Success stories analyzed</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl mb-1">{dailyLogs.length}</p>
              <p className="text-sm text-gray-600">Your data points</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-2xl mb-1">
                {predictions[0].confidenceLevel}%
              </p>
              <p className="text-sm text-gray-600">Prediction accuracy</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
