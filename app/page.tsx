"use client";
import { useState } from 'react';

export default function Home() {
  const [url, setUrl] = useState<string>('');
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) {
      setSummary('Please enter a YouTube URL!');
      return;
    }

    // URL validation
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
    if (!youtubeRegex.test(url)) {
      setSummary('Please enter a valid YouTube URL!');
      return;
    }

    setLoading(true);
    setSummary('Processing... (may take 10-60 seconds)');

    try {
      const res = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || `HTTP error! status: ${res.status}`);
      }
      
      if (data.error) {
        setSummary(`Error: ${data.error}`);
      } else {
        setSummary(data.summary);
      }
    } catch (err: any) {
      setSummary(`Error: ${err.message || 'Something went wrong. Check if API route is working.'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <h1 className="text-4xl font-bold mb-8 text-blue-600">YT AI Summarizer</h1>
      
      <form onSubmit={handleSubmit} className="w-full max-w-lg bg-white p-6 rounded-lg shadow-md">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste YouTube video URL here"
          className="w-full p-3 border border-gray-300 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        
        <button
          type="submit"
          disabled={loading}
          className={`w-full p-3 rounded font-semibold text-white ${
            loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {loading ? 'Summarizing...' : 'Get Summary'}
        </button>
      </form>

      {summary && (
        <div className="mt-8 w-full max-w-lg bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 text-gray-800">Summary:</h2>
          <div className="whitespace-pre-wrap text-sm text-gray-700">
            {summary}
          </div>
        </div>
      )}
    </div>
  );
}