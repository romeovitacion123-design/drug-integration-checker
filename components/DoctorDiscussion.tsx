
import React, { useState } from 'react';
import { Comment } from '../types';

interface Props {
  comments: Comment[];
  onAddComment: (text: string) => void;
}

const DoctorDiscussion: React.FC<Props> = ({ comments, onAddComment }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onAddComment(text);
      setText('');
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share clinical findings or treatment recommendations..."
          className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="flex justify-between items-center">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest flex items-center space-x-1">
            <i className="fa-solid fa-lock text-emerald-500"></i>
            <span>Encrypted Professional Network</span>
          </span>
          <button
            type="submit"
            disabled={!text.trim()}
            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50"
          >
            Post Recommendation
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-4 italic">No professional notes added yet for this case.</p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex space-x-3 group">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200 text-slate-500">
                <i className="fa-solid fa-user-md"></i>
              </div>
              <div className="bg-slate-50 rounded-2xl p-4 flex-1 border border-slate-100 group-hover:border-blue-100 transition-colors">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-800 text-sm">{comment.author}</span>
                    <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold">{comment.role}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {comment.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-sm text-slate-700 leading-relaxed">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DoctorDiscussion;
