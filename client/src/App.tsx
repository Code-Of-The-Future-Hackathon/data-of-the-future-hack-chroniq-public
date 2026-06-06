import { useEffect, useState } from 'react';
import { LoginPage } from './components/LoginPage';
import { PersonalQuestionnaire } from './components/PersonalQuestionnaire';
import { AvatarSetup } from './components/AvatarSetup';
import { FutureMessage } from './components/FutureMessage';
import { Dashboard } from './components/Dashboard';
import { TipsPage } from './components/TipsPage';
import { ChatBot } from './components/ChatBot';
import { BottomNav } from './components/BottomNav';
import { AchievementsPage } from './components/AchievementsPage';
import { CommunityPage } from './components/CommunityPage';
import { PredictionPage } from './components/PredictionPage';
import { TimeCapsulePage } from './components/TimeCapsulePage';
import { API_BASE_URL, AuthSession, persistSession } from './lib/auth';

export type PersonalInfo = {
  occupation?: string;
  relationshipStatus?: string;
  hasChildren?: string;
  stressLevel?: string;
  sleepQuality?: string;
  exerciseFrequency?: string;
  supportSystem?: string;
  previousAttempts?: string;
  triggers?: string[];
  goals?: string[];
};

export type UserData = {
  name: string;
  age: string;
  weight: string;
  height: string;
  email?: string;
  avatar?: string;
  habit?: string;
  reason?: string;
  futureMessage?: string;
  startDate?: string;
  personalInfo?: PersonalInfo;
};

export type DailyLog = {
  date: string;
  feeling: string;
  note: string;
};

const PROFILE_STORAGE_PREFIX = 'auth.profile.';

function loadProfile(email: string): UserData | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const stored = window.localStorage.getItem(`${PROFILE_STORAGE_PREFIX}${email}`);
  if (!stored) {
    return null;
  }
  try {
    return JSON.parse(stored) as UserData;
  } catch (error) {
    console.warn('Failed to parse stored profile', error);
    return null;
  }
}

function saveProfile(email: string, profile: UserData) {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(`${PROFILE_STORAGE_PREFIX}${email}`, JSON.stringify(profile));
}

function createDefaultProfile(email: string): UserData {
  const nameFromEmail = email.split('@')[0] || 'Friend';
  return {
    name: nameFromEmail,
    age: '',
    weight: '',
    height: '',
    email,
  };
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<'login' | 'questionnaire' | 'avatar' | 'message' | 'dashboard' | 'tips' | 'chat' | 'achievements' | 'community' | 'prediction' | 'timecapsule'>('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const clearSession = () => persistSession(null);
    clearSession();
    window.addEventListener('beforeunload', clearSession);
    return () => {
      window.removeEventListener('beforeunload', clearSession);
      clearSession();
    };
  }, []);

  useEffect(() => {
    if (!session || !userData) {
      return;
    }
    saveProfile(session.email, userData);
  }, [session, userData]);

  const handleAuthSuccess = (authSession: AuthSession, profileOverride?: UserData) => {
    setSession(authSession);
    const storedProfile = loadProfile(authSession.email);
    const baseProfile = storedProfile ?? createDefaultProfile(authSession.email);
    const profile = profileOverride ? { ...baseProfile, ...profileOverride, email: authSession.email } : baseProfile;

    setUserData(profile);
    setIsLoggedIn(true);
    setCurrentPage(profile.habit ? 'dashboard' : 'questionnaire');
  };

  const handleQuestionnaireComplete = (personalInfo: PersonalInfo) => {
    setUserData((prev: UserData | null) => ({
      ...prev!,
      personalInfo
    }));

    if (session?.userId) {
      const submitQuestionnaire = async () => {
        try {
          await fetch(`${API_BASE_URL}/user_test_results_manager/${session.userId}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(session.token ? { Authorization: `${session.tokenType} ${session.token}` } : {}),
            },
            body: JSON.stringify(personalInfo),
          });
        } catch (error) {
          console.error('Failed to persist questionnaire results', error);
        }
      };

      void submitQuestionnaire();
    }

    setCurrentPage('avatar');
  };

  const handleAvatarSetup = (avatar: string, habit: string, reason: string) => {
    setUserData((prev: UserData | null) => ({
      ...prev!,
      avatar,
      habit,
      reason,
      startDate: new Date().toISOString()
    }));
    setCurrentPage('message');
  };

  const handleFutureMessage = (message: string) => {
    setUserData((prev: UserData | null) => ({
      ...prev!,
      futureMessage: message
    }));
    setCurrentPage('dashboard');
  };

  const handleDailyLog = (log: DailyLog) => {
    setDailyLogs((prev: DailyLog[]) => [...prev, log]);
  };

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 pb-20">
      {currentPage === 'questionnaire' && (
        <PersonalQuestionnaire 
          userName={userData?.name || ''} 
          onComplete={handleQuestionnaireComplete} 
        />
      )}
      {currentPage === 'avatar' && (
        <AvatarSetup 
          userName={userData?.name || ''} 
          onComplete={handleAvatarSetup} 
        />
      )}
      {currentPage === 'message' && (
        <FutureMessage 
          userName={userData?.name || ''} 
          onComplete={handleFutureMessage}
          onSkip={() => setCurrentPage('dashboard')}
        />
      )}
  {currentPage === 'dashboard' && (
        <Dashboard 
          userData={userData!}
          dailyLogs={dailyLogs}
          onNavigate={setCurrentPage}
          onDailyLog={handleDailyLog}
        />
      )}
  {currentPage === 'tips' && (
        <TipsPage 
          habit={userData?.habit || ''}
          onBack={() => setCurrentPage('dashboard')}
        />
      )}
  {currentPage === 'chat' && (
        <ChatBot 
          userName={userData?.name || ''}
          habit={userData?.habit || ''}
          onBack={() => setCurrentPage('dashboard')}
        />
      )}
  {currentPage === 'achievements' && (
        <AchievementsPage 
          userData={userData!}
          dailyLogs={dailyLogs}
          onBack={() => setCurrentPage('dashboard')}
        />
      )}
  {currentPage === 'community' && (
        <CommunityPage 
          userData={userData!}
          session={session}
          onBack={() => setCurrentPage('dashboard')}
        />
      )}
      {currentPage === 'prediction' && (
        <PredictionPage 
          userData={userData!}
          dailyLogs={dailyLogs}
          onBack={() => setCurrentPage('dashboard')}
        />
      )}
      {currentPage === 'timecapsule' && (
        <TimeCapsulePage 
          userData={userData!}
          onBack={() => setCurrentPage('dashboard')}
        />
      )}
  {/* Persistent bottom navigation across pages (hidden on chat) */}
  {['dashboard','tips','achievements','community','prediction','timecapsule'].includes(currentPage) && (
        <BottomNav current={currentPage as any} onNavigate={setCurrentPage as any} />
      )}
    </div>
  );
}
