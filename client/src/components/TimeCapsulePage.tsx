import { useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Clock, Mail, Send, Sparkles } from 'lucide-react';
import { UserData } from '../App';
import { API_BASE_URL } from '../lib/auth';

type TimeCapsulePageProps = {
  userData: UserData;
  onBack: () => void;
};

type SubmitEvent = {
  preventDefault: () => void;
};

type FormState = {
  email: string;
  subject: string;
  message: string;
  sendDate: string;
  sendTime: string;
};

type ScheduleResponse = {
  status?: string;
  recipient_email?: string;
  send_at?: string;
  provider_response?: unknown;
};

export function TimeCapsulePage({ userData, onBack }: TimeCapsulePageProps) {
  const defaultDate = useMemo(() => {
    const date = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    return date.toISOString().split('T')[0];
  }, []);

  const [form, setForm] = useState<FormState>({
    email: userData.email || '',
    subject: 'A message from your future self',
    message:
      userData.futureMessage ||
      "Dear future me,\nI hope you're proud of how far you've come. Remember why you started and how strong you are today.",
    sendDate: defaultDate,
    sendTime: '09:00',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<ScheduleResponse | null>(null);

  const handleChange = (field: keyof FormState) => (value: string) => {
    setForm((prev: FormState) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (event?: SubmitEvent) => {
    event?.preventDefault();
    setError(null);
    setSuccess(null);

    if (!form.email || !form.message || !form.sendDate) {
      setError('Please fill in the email, message, and date.');
      return;
    }

    const time = form.sendTime || '09:00';
    const sendAtLocal = new Date(`${form.sendDate}T${time}`);
    if (Number.isNaN(sendAtLocal.getTime())) {
      setError('Please choose a valid date and time.');
      return;
    }

    const payload = {
      recipient_email: form.email,
      subject: form.subject || 'A message from your future self',
      message: form.message,
      send_at: sendAtLocal.toISOString(),
      metadata: {
        senderName: userData.name,
        habit: userData.habit,
        reason: userData.reason,
        createdAt: new Date().toISOString(),
      },
    };

    setIsSubmitting(true);
    try {
      const response = await fetch(`${API_BASE_URL}/timecapsule/schedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to schedule your time capsule.');
      }

      setSuccess(data as ScheduleResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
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
          <h1 className="text-2xl">Send a Time Capsule</h1>
        </div>

        <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl shadow-lg p-6 mb-6 text-white">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6" />
            <h2>Send Love to Your Future Self</h2>
          </div>
          <p className="text-blue-50">
            Craft a heartfelt message for the future. We'll deliver it when the time is right, so you can celebrate your progress and remember your why.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Recipient email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email')(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="future.you@email.com"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Subject</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => handleChange('subject')(e.target.value)}
                className="w-full px-3 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="A message from your future self"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Message</label>
            <textarea
              value={form.message}
              onChange={(e) => handleChange('message')(e.target.value)}
              className="w-full px-3 py-3 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[160px]"
              placeholder="Write a letter to your future self..."
            />
            <p className="text-xs text-gray-400 mt-1">Tip: Remind yourself why you started, celebrate progress, and set intentions.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Send on</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="date"
                  value={form.sendDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => handleChange('sendDate')(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Send at</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="time"
                  value={form.sendTime}
                  onChange={(e) => handleChange('sendTime')(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 text-sm text-blue-700">
            <p className="font-medium mb-1">What we'll remember for you:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Your reason: {userData.reason || 'Stay on track with your goals'}</li>
              <li>Current habit: {userData.habit || 'Building healthier choices'}</li>
              <li>Start date: {userData.startDate ? new Date(userData.startDate).toLocaleDateString() : 'Today'}</li>
            </ul>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-green-700 text-sm">
              <p className="font-medium mb-1">Time capsule scheduled successfully!</p>
              <p>
                We'll deliver your message to <span className="font-semibold">{success.recipient_email || form.email}</span> on
                {' '}
                <span className="font-semibold">
                  {success.send_at ? new Date(success.send_at).toLocaleString() : new Date(`${form.sendDate}T${form.sendTime || '09:00'}`).toLocaleString()}
                </span>.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all disabled:opacity-60"
            >
              <Send className="w-5 h-5" />
              {isSubmitting ? 'Scheduling…' : 'Schedule delivery'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
