import { ArrowLeft, Trophy, Award, Star, Lock, Flame, Calendar, Target, Heart } from 'lucide-react';
import { UserData, DailyLog } from '../App';

type AchievementsPageProps = {
  userData: UserData;
  dailyLogs: DailyLog[];
  onBack: () => void;
};

type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  requirement: number;
  achieved: boolean;
  progress: number;
};

export function AchievementsPage({ userData, dailyLogs, onBack }: AchievementsPageProps) {
  const daysSinceStart = userData.startDate 
    ? Math.floor((new Date().getTime() - new Date(userData.startDate).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const currentStreak = dailyLogs.length > 0 ? dailyLogs.length : daysSinceStart;
  const checkInsCount = dailyLogs.length;

  const achievements: Achievement[] = [
    {
      id: 'first-day',
      title: 'First Day Strong',
      description: 'Complete your first day',
      icon: Star,
      color: 'from-yellow-400 to-orange-500',
      requirement: 1,
      achieved: daysSinceStart >= 1,
      progress: Math.min(daysSinceStart, 1)
    },
    {
      id: 'week-warrior',
      title: 'Week Warrior',
      description: 'Maintain a 7-day streak',
      icon: Flame,
      color: 'from-orange-400 to-red-500',
      requirement: 7,
      achieved: currentStreak >= 7,
      progress: Math.min(currentStreak, 7)
    },
    {
      id: 'month-master',
      title: 'Month Master',
      description: 'Reach 30 days of progress',
      icon: Calendar,
      color: 'from-blue-400 to-purple-500',
      requirement: 30,
      achieved: daysSinceStart >= 30,
      progress: Math.min(daysSinceStart, 30)
    },
    {
      id: 'check-in-champion',
      title: 'Check-In Champion',
      description: 'Complete 10 daily check-ins',
      icon: Target,
      color: 'from-green-400 to-emerald-500',
      requirement: 10,
      achieved: checkInsCount >= 10,
      progress: Math.min(checkInsCount, 10)
    },
    {
      id: 'consistent-tracker',
      title: 'Consistent Tracker',
      description: 'Log your progress for 5 consecutive days',
      icon: Trophy,
      color: 'from-purple-400 to-pink-500',
      requirement: 5,
      achieved: currentStreak >= 5,
      progress: Math.min(currentStreak, 5)
    },
    {
      id: 'self-care-hero',
      title: 'Self-Care Hero',
      description: 'Reach 90 days smoke-free',
      icon: Heart,
      color: 'from-red-400 to-pink-500',
      requirement: 90,
      achieved: daysSinceStart >= 90,
      progress: Math.min(daysSinceStart, 90)
    }
  ];

  const achievedCount = achievements.filter(a => a.achieved).length;
  const totalAchievements = achievements.length;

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
          <h1 className="text-2xl">Achievements</h1>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl shadow-lg p-6 mb-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-8 h-8" />
            <div>
              <h2 className="text-xl">Your Progress</h2>
              <p className="text-purple-100">
                {achievedCount} of {totalAchievements} achievements unlocked
              </p>
            </div>
          </div>
          
          <div className="bg-white bg-opacity-20 rounded-full h-3 overflow-hidden">
            <div
              className="bg-white h-full rounded-full transition-all duration-500"
              style={{ width: `${(achievedCount / totalAchievements) * 100}%` }}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {achievements.map((achievement) => {
            const Icon = achievement.icon;
            const progressPercent = (achievement.progress / achievement.requirement) * 100;

            return (
              <div
                key={achievement.id}
                className={`bg-white rounded-2xl shadow-lg p-6 transition-all ${
                  achievement.achieved
                    ? 'ring-2 ring-green-500'
                    : 'opacity-75'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${achievement.color} flex items-center justify-center flex-shrink-0 relative`}>
                    {achievement.achieved ? (
                      <Icon className="w-8 h-8 text-white" />
                    ) : (
                      <>
                        <Icon className="w-8 h-8 text-white opacity-50" />
                        <Lock className="w-4 h-4 text-white absolute top-1 right-1" />
                      </>
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg">{achievement.title}</h3>
                      {achievement.achieved && (
                        <Award className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                    <p className="text-gray-600 text-sm mb-3">
                      {achievement.description}
                    </p>

                    {!achievement.achieved && (
                      <div>
                        <div className="flex justify-between text-sm text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{achievement.progress}/{achievement.requirement}</span>
                        </div>
                        <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div
                            className={`bg-gradient-to-r ${achievement.color} h-full rounded-full transition-all duration-500`}
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {achievement.achieved && (
                      <div className="flex items-center gap-2 text-green-600 text-sm">
                        <Star className="w-4 h-4 fill-current" />
                        <span>Unlocked!</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {achievedCount > 0 && (
          <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
            <h3 className="mb-4">Keep Going! 🎉</h3>
            <p className="text-gray-600">
              You've unlocked {achievedCount} achievement{achievedCount !== 1 ? 's' : ''}! 
              Your dedication is inspiring. Every milestone is a step towards a healthier you.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
