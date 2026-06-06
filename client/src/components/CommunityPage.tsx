import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Users, MessageCircle, Filter, Sparkles } from 'lucide-react';
import { UserData } from '../App';
import { API_BASE_URL, AuthSession } from '../lib/auth';

type CommunityPageProps = {
  userData: UserData;
  session: AuthSession | null;
  onBack: () => void;
};

const QUESTION_LABELS = {
  occupation: 'Occupation',
  relationshipStatus: 'Relationship Status',
  hasChildren: 'Has Children',
} as const;

type QuestionKey = keyof typeof QUESTION_LABELS;

const QUESTION_KEYS = Object.keys(QUESTION_LABELS) as QuestionKey[];

type CommunityApiMember = {
  id: number;
  email: string;
} & Partial<Record<QuestionKey, string | null>>;

type CommunityMember = {
  id: number;
  email: string;
  displayName: string;
  avatarUrl: string;
  answers: Record<QuestionKey, string>;
  matchingAnswers: QuestionKey[];
  completedAnswers: number;
};

const formatDisplayName = (email: string | null | undefined, fallbackId: number): string => {
  if (!email) {
    return `Member ${fallbackId}`;
  }

  const [localPart] = email.split('@');
  if (!localPart) {
    return email;
  }

  const cleaned = localPart.replace(/[^a-zA-Z0-9]+/g, ' ').trim();
  if (!cleaned) {
    return email;
  }

  return cleaned
    .split(/\s+/)
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
};

const createAvatarUrl = (seed: string): string =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

export function CommunityPage({ userData, session, onBack }: CommunityPageProps) {
  const [filterBy, setFilterBy] = useState<'all' | 'matches' | 'complete'>('matches');
  const [rawMembers, setRawMembers] = useState<CommunityApiMember[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    const loadMembers = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const headers = new Headers({ Accept: 'application/json' });
        if (session?.token && session?.tokenType) {
          headers.set('Authorization', `${session.tokenType} ${session.token}`);
        }

        const response = await fetch(`${API_BASE_URL}/user_test_results_manager`, {
          method: 'GET',
          headers,
          signal: controller.signal,
        });

        let payload: unknown;
        const contentType = response.headers.get('content-type') ?? '';
        if (contentType.includes('application/json')) {
          payload = await response.json();
        }

        if (!response.ok) {
          const errorMessage =
            (payload as { error?: string; message?: string } | undefined)?.error ??
            (payload as { error?: string; message?: string } | undefined)?.message ??
            response.statusText ??
            'Failed to load community members';
          throw new Error(errorMessage);
        }

        if (!isActive) {
          return;
        }

        const users = (payload as { users?: CommunityApiMember[] } | undefined)?.users;
        setRawMembers(Array.isArray(users) ? users : []);
      } catch (fetchError) {
        if (!isActive) {
          return;
        }
        if (fetchError instanceof DOMException && fetchError.name === 'AbortError') {
          return;
        }
        const message =
          fetchError instanceof Error ? fetchError.message : 'Failed to load community members';
        setError(message);
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadMembers();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [session?.token, session?.tokenType]);

  const normalizedAnswers = useMemo(
    () => ({
      occupation: (userData.personalInfo?.occupation ?? '').trim(),
      relationshipStatus: (userData.personalInfo?.relationshipStatus ?? '').trim(),
      hasChildren: (userData.personalInfo?.hasChildren ?? '').trim(),
    }),
    [
      userData.personalInfo?.occupation,
      userData.personalInfo?.relationshipStatus,
      userData.personalInfo?.hasChildren,
    ],
  );

  const hasAnyUserAnswers = useMemo(
    () => QUESTION_KEYS.some((key) => normalizedAnswers[key].length > 0),
    [normalizedAnswers],
  );

  const members = useMemo<CommunityMember[]>(() => {
    return rawMembers
      .filter((member: CommunityApiMember) => typeof member?.id === 'number')
      .filter((member: CommunityApiMember) => member.id !== session?.userId)
      .map((member: CommunityApiMember) => {
        const answers: Record<QuestionKey, string> = {
          occupation: (member.occupation ?? '').trim(),
          relationshipStatus: (member.relationshipStatus ?? '').trim(),
          hasChildren: (member.hasChildren ?? '').trim(),
        };

        const matchingAnswers = QUESTION_KEYS.filter(
          (key) =>
            answers[key] &&
            normalizedAnswers[key] &&
            answers[key].localeCompare(normalizedAnswers[key], undefined, { sensitivity: 'accent' }) === 0,
        );

        const completedAnswers = QUESTION_KEYS.reduce(
          (count, key) => (answers[key] ? count + 1 : count),
          0,
        );

        const avatarSeed = member.email || `member-${member.id}`;

        return {
          id: member.id,
          email: member.email,
          displayName: formatDisplayName(member.email, member.id),
          avatarUrl: createAvatarUrl(avatarSeed),
          answers,
          matchingAnswers,
          completedAnswers,
        };
      });
  }, [normalizedAnswers, rawMembers, session?.userId]);

  const filteredMembers = useMemo(() => {
    if (filterBy === 'matches') {
      return members.filter((member: CommunityMember) => member.matchingAnswers.length > 0);
    }
    if (filterBy === 'complete') {
      return members.filter(
        (member: CommunityMember) => member.completedAnswers === QUESTION_KEYS.length,
      );
    }
    return members;
  }, [filterBy, members]);

  const matchesCount = useMemo(
    () => members.filter((member: CommunityMember) => member.matchingAnswers.length > 0).length,
    [members],
  );

  const completeCount = useMemo(
    () =>
      members.filter((member: CommunityMember) => member.completedAnswers === QUESTION_KEYS.length)
        .length,
    [members],
  );

  const showInitialPlaceholder = isLoading && rawMembers.length === 0;
  const noMembersToShow = !isLoading && !error && filteredMembers.length === 0;

  const handleConnect = (member: CommunityMember) => {
    const targetName = member.displayName || 'this member';
    alert(`Connection request sent to ${targetName}! You can now chat together.`);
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
          <h1 className="text-2xl">Community</h1>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg p-6 mb-6 text-white">
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-6 h-6" />
            <h2>Connect with Others</h2>
          </div>
          <p className="text-blue-100/90">
            We match you with people using the first three questionnaire answers: occupation, relationship status, and whether you have children.
          </p>
          {hasAnyUserAnswers ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {QUESTION_KEYS.map((key) => (
                <div key={key} className="rounded-xl bg-white/10 p-3">
                  <p className="text-xs uppercase tracking-wider text-blue-100/70">
                    {QUESTION_LABELS[key]}
                  </p>
                  <p className="text-sm text-white mt-1">
                    {normalizedAnswers[key] || 'Not set yet'}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-blue-100/80">
              Complete these answers to unlock personalised community matches.
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-4 mb-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex items-center gap-3 text-gray-600">
              <Filter className="w-5 h-5" />
              <span className="text-sm font-medium">Filter members</span>
            </div>
            <div className="flex flex-wrap gap-2 md:flex-1">
              <button
                onClick={() => setFilterBy('all')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  filterBy === 'all'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Members ({members.length})
              </button>
              <button
                onClick={() => setFilterBy('matches')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  filterBy === 'matches'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Shared Experiences ({matchesCount})
              </button>
              <button
                onClick={() => setFilterBy('complete')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  filterBy === 'complete'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Complete Profiles ({completeCount})
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-rose-50 text-rose-700 border border-rose-200 rounded-2xl p-4 mb-6">
            <p className="text-sm font-medium">{error}</p>
            <p className="text-xs text-rose-500/80 mt-1">
              Please try again in a moment.
            </p>
          </div>
        )}

        <div className="space-y-4">
          {showInitialPlaceholder && (
            <div className="bg-white rounded-2xl shadow-lg p-6 animate-pulse text-gray-400">
              Loading community members...
            </div>
          )}

          {!showInitialPlaceholder &&
            filteredMembers.map((member) => (
              <div
                key={member.id}
                className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex flex-col gap-6 md:flex-row md:gap-8">
                  <div className="md:w-64 flex flex-col gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={member.avatarUrl}
                        alt={member.displayName}
                        className="w-16 h-16 rounded-full border border-gray-200"
                      />
                      <div>
                        <h3 className="text-lg font-semibold">{member.displayName}</h3>
                        <p className="text-sm text-gray-500 break-all">{member.email}</p>
                        <p className="text-xs text-gray-400 mt-1">
                          Answered {member.completedAnswers} of {QUESTION_KEYS.length} key questions
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleConnect(member)}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Connect
                    </button>
                  </div>

                  <div className="flex-1 space-y-4">
                    {member.matchingAnswers.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                          <Sparkles className="w-4 h-4" />
                          Shared with you
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {member.matchingAnswers.map((key) => (
                            <span
                              key={key}
                              className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs"
                            >
                              {QUESTION_LABELS[key]}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-3">
                      {QUESTION_KEYS.map((key) => (
                        <div key={key} className="rounded-xl bg-gray-50 p-3">
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                            {QUESTION_LABELS[key]}
                          </p>
                          <p className="text-sm text-gray-700 mt-1">
                            {member.answers[key] || 'Not shared yet'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>

        {noMembersToShow && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center mt-6">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No members match your current filter yet.</p>
            <button
              onClick={() => setFilterBy('all')}
              className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              View All Members
            </button>
          </div>
        )}

        <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="mb-4">Community Guidelines</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Be supportive and encouraging to others</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Share your experiences and tips that worked for you</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Respect privacy and personal boundaries</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500">✓</span>
              <span>Celebrate victories, no matter how small</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
