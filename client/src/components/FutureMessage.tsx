import { useState } from 'react';
import { Mail, ArrowRight, SkipForward } from 'lucide-react';

type FutureMessageProps = {
  userName: string;
  onComplete: (message: string) => void;
  onSkip: () => void;
};

export function FutureMessage({ userName, onComplete, onSkip }: FutureMessageProps) {
  const [message, setMessage] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('30');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete(message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full mb-4">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl mb-2">Message to Your Future Self</h2>
          <p className="text-gray-600">
            Write a message of encouragement that you'll receive after achieving your goal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-2">When should you receive this message?</label>
            <select
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="7">After 7 days</option>
              <option value="14">After 14 days</option>
              <option value="30">After 30 days</option>
              <option value="60">After 60 days</option>
              <option value="90">After 90 days</option>
            </select>
          </div>

          <div>
            <label className="block mb-2">Your message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={8}
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
              placeholder={`Dear future ${userName},\n\nBy the time you read this, you will have come so far...\n\nRemember why you started this journey...`}
            />
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <p className="text-sm text-purple-800">
              💡 <span>Tip:</span> Write about how proud you'll be, the changes you expect to see, and why this journey matters to you.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onSkip}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all flex items-center justify-center gap-2"
            >
              <SkipForward className="w-5 h-5" />
              Skip for Now
            </button>
            <button
              type="submit"
              disabled={!message}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 px-4 rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save Message
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
