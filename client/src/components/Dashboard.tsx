import { useState } from 'react';
import { UserData, DailyLog } from '../App';
import { 
  Home, 
  Trophy, 
  MessageCircle, 
  Lightbulb, 
  Calendar,
  TrendingUp,
  Heart,
  Flame,
  Target,
  Smile,
  Meh,
  Frown,
  Users,
  Brain
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type DashboardProps = {
  userData: UserData;
  dailyLogs: DailyLog[];
  onNavigate: (page: 'dashboard' | 'tips' | 'chat' | 'achievements' | 'community' | 'prediction') => void;
  onDailyLog: (log: DailyLog) => void;
};

export function Dashboard({ userData, dailyLogs, onNavigate, onDailyLog }: DashboardProps) {
  const [showDailyCheck, setShowDailyCheck] = useState(false);
  const [todayFeeling, setTodayFeeling] = useState<'good' | 'okay' | 'struggling' | ''>('');
  const [todayNote, setTodayNote] = useState('');

  const daysSinceStart = userData.startDate 
    ? Math.floor((new Date().getTime() - new Date(userData.startDate).getTime()) / (1000 * 60 * 60 * 24))
    : 0;

  const currentStreak = dailyLogs.length > 0 ? dailyLogs.length : daysSinceStart;

  const handleDailyCheckIn = () => {
    if (todayFeeling) {
      onDailyLog({
        date: new Date().toISOString(),
        feeling: todayFeeling,
        note: todayNote
      });
      setShowDailyCheck(false);
      setTodayFeeling('');
      setTodayNote('');
    }
  };

  const progressData = [
    { day: 'Day 1', mood: 3 },
    { day: 'Day 2', mood: 4 },
    { day: 'Day 3', mood: 3.5 },
    { day: 'Day 4', mood: 5 },
    { day: 'Day 5', mood: 4.5 },
    { day: 'Day 6', mood: 5 },
    { day: 'Today', mood: todayFeeling === 'good' ? 5 : todayFeeling === 'okay' ? 3.5 : 2 }
  ];

  const todayAlreadyLogged = dailyLogs.some(log => {
    const logDate = new Date(log.date).toDateString();
    const today = new Date().toDateString();
    return logDate === today;
  });

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto p-4 pb-24">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-4 mb-4">
            {userData.avatar && (
              <img src={userData.avatar} alt="Avatar" className="w-16 h-16 rounded-full" />
            )}
            <div className="flex-1">
              <h1 className="text-2xl">Welcome back, {userData.name}!</h1>
              <p className="text-gray-600">You're doing great on your journey</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-6">
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-gray-700">Current Streak</span>
              </div>
              <p className="text-2xl text-orange-600">{currentStreak} days</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-700">Goal</span>
              </div>
              <p className="text-sm text-green-600">Overcome {userData.habit}</p>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-5 h-5 text-blue-500" />
                <span className="text-sm text-gray-700">Health Score</span>
              </div>
              <p className="text-2xl text-blue-600">{Math.min(50 + currentStreak * 5, 100)}/100</p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {!todayAlreadyLogged && (
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl shadow-lg p-6 text-white">
              <div className="flex flex-col gap-3">
                <div>
                  <h3 className="mb-1">Daily Check-In</h3>
                  <p className="text-purple-100 text-sm">How are you feeling today?</p>
                </div>
                <button
                  onClick={() => setShowDailyCheck(true)}
                  className="px-6 py-2 bg-white text-purple-600 rounded-lg hover:bg-purple-50 transition-colors"
                >
                  Check In
                </button>
              </div>
            </div>
          )}
          
          <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex flex-col gap-3">
              <div>
                <h3 className="mb-1">Find Your Community</h3>
                <p className="text-blue-100 text-sm">Connect with others on the same journey</p>
              </div>
              <button
                onClick={() => onNavigate('community')}
                className="px-6 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex items-center justify-center gap-2"
              >
                <Users className="w-4 h-4" />
                Explore
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 text-white">
            <div className="flex flex-col gap-3">
              <div>
                <h3 className="mb-1">See Your Future</h3>
                <p className="text-green-100 text-sm">AI predicts your progress</p>
              </div>
              <button
                onClick={() => onNavigate('prediction')}
                className="px-6 py-2 bg-white text-green-600 rounded-lg hover:bg-green-50 transition-colors flex items-center justify-center gap-2"
              >
                <Brain className="w-4 h-4" />
                View Predictions
              </button>
            </div>
          </div>
        </div>

        {showDailyCheck && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md">
              <h3 className="mb-4">Daily Check-In</h3>
              
              <p className="mb-4 text-gray-600">How are you feeling today?</p>
              
              <div className="flex gap-4 mb-6">
                <button
                  onClick={() => setTodayFeeling('good')}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                    todayFeeling === 'good'
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-green-300'
                  }`}
                >
                  <Smile className={`w-8 h-8 mx-auto mb-2 ${todayFeeling === 'good' ? 'text-green-500' : 'text-gray-400'}`} />
                  <p className="text-sm text-center">Great</p>
                </button>
                
                <button
                  onClick={() => setTodayFeeling('okay')}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                    todayFeeling === 'okay'
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-gray-200 hover:border-yellow-300'
                  }`}
                >
                  <Meh className={`w-8 h-8 mx-auto mb-2 ${todayFeeling === 'okay' ? 'text-yellow-500' : 'text-gray-400'}`} />
                  <p className="text-sm text-center">Okay</p>
                </button>
                
                <button
                  onClick={() => setTodayFeeling('struggling')}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all ${
                    todayFeeling === 'struggling'
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-200 hover:border-red-300'
                  }`}
                >
                  <Frown className={`w-8 h-8 mx-auto mb-2 ${todayFeeling === 'struggling' ? 'text-red-500' : 'text-gray-400'}`} />
                  <p className="text-sm text-center">Struggling</p>
                </button>
              </div>

              <textarea
                value={todayNote}
                onChange={(e) => setTodayNote(e.target.value)}
                placeholder="Any notes about today? (optional)"
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none mb-4"
                rows={3}
              />

              <div className="flex gap-3">
                <button
                  onClick={() => setShowDailyCheck(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDailyCheckIn}
                  disabled={!todayFeeling}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg hover:from-purple-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            <h3>Your Progress</h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" stroke="#999" />
              <YAxis domain={[0, 5]} stroke="#999" />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="mood" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-purple-500" />
            <h3>Recent Check-Ins</h3>
          </div>
          
          {dailyLogs.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No check-ins yet. Start your first one today!</p>
          ) : (
            <div className="space-y-3">
              {dailyLogs.slice(-5).reverse().map((log, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    log.feeling === 'good' ? 'bg-green-100' :
                    log.feeling === 'okay' ? 'bg-yellow-100' : 'bg-red-100'
                  }`}>
                    {log.feeling === 'good' ? <Smile className="w-5 h-5 text-green-600" /> :
                     log.feeling === 'okay' ? <Meh className="w-5 h-5 text-yellow-600" /> :
                     <Frown className="w-5 h-5 text-red-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{new Date(log.date).toLocaleDateString()}</p>
                    {log.note && <p className="text-sm text-gray-600">{log.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

  {/* Bottom navigation moved to shared component rendered in App */}
    </div>
  );
}
