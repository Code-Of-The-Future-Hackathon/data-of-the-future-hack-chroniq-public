import { Home, Users, Brain, Lightbulb, MessageCircle, Trophy, Send } from 'lucide-react';

type Page = 'dashboard' | 'tips' | 'chat' | 'achievements' | 'community' | 'prediction' | 'timecapsule';

type BottomNavProps = {
  current: Page;
  onNavigate: (page: Page) => void;
};

export function BottomNav({ current, onNavigate }: BottomNavProps) {
  const itemCls = (active: boolean) =>
    `flex flex-col items-center gap-1 text-xs ${active ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'}`;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-3 z-40">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-1">
        <button onClick={() => onNavigate('dashboard')} className={itemCls(current === 'dashboard')} aria-label="Home">
          <Home className="w-4 h-4" />
          <span>Home</span>
        </button>
        <button onClick={() => onNavigate('community')} className={itemCls(current === 'community')} aria-label="Community">
          <Users className="w-4 h-4" />
          <span>Community</span>
        </button>
        <button onClick={() => onNavigate('prediction')} className={itemCls(current === 'prediction')} aria-label="Predict">
          <Brain className="w-4 h-4" />
          <span>Predict</span>
        </button>
        <button onClick={() => onNavigate('timecapsule')} className={itemCls(current === 'timecapsule')} aria-label="Time Capsule">
          <Send className="w-4 h-4" />
          <span>Time Capsule</span>
        </button>
        <button onClick={() => onNavigate('tips')} className={itemCls(current === 'tips')} aria-label="Tips">
          <Lightbulb className="w-4 h-4" />
          <span>Tips</span>
        </button>
        <button onClick={() => onNavigate('chat')} className={itemCls(current === 'chat')} aria-label="Chat">
          <MessageCircle className="w-4 h-4" />
          <span>Chat</span>
        </button>
        <button onClick={() => onNavigate('achievements')} className={itemCls(current === 'achievements')} aria-label="Awards">
          <Trophy className="w-4 h-4" />
          <span>Awards</span>
        </button>
      </div>
    </div>
  );
}
