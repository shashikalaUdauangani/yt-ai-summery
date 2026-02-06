import { NextResponse } from 'next/server';
import { YoutubeTranscript } from 'youtube-transcript';
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request: Request) {
  try {
    const { url } = await request.json();
    
    if (!url) {
      return NextResponse.json(
        { error: 'No URL provided' }, 
        { status: 400 }
      );
    }

    console.log('Fetching transcript for:', url);
    
    // Fetch YouTube transcript
    const transcript = await YoutubeTranscript.fetchTranscript(url);
    const fullText = transcript.map((item: any) => item.text).join(' ');
    
    console.log('Transcript length:', fullText.length);
    
    // Summarize with Groq AI
    const response = await groq.chat.completions.create({
      model: 'llama-3.1-70b-versatile',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful assistant that summarizes YouTube videos clearly and concisely in bullet points. Provide the summary in Sinhala first, then in English.',
        },
        {
          role: 'user',
          content: `Summarize this transcript in bullet points (Sinhala first, then English):\n\n${fullText.slice(0, 15000)}`,
        },
      ],
      max_tokens: 1000,
      temperature: 0.7,
    });

    const summary = response.choices[0]?.message?.content || 'No summary generated';
    
    return NextResponse.json({ summary });
    
  } catch (error: any) {
    console.error('Error in /api/summarize:', error);
    
    let errorMsg = 'Failed to process video';
    
    if (error.message?.includes('Transcript is disabled')) {
      errorMsg = 'Transcript/subtitles are disabled on this video. Try another video with captions enabled.';
    } else if (error.message?.includes('rate limit')) {
      errorMsg = 'Groq rate limit reached – try again later.';
    } else if (error.message?.includes('API key')) {
      errorMsg = 'Groq API key issue – check your .env.local file.';
    } else if (error.message?.includes('Invalid video id')) {
      errorMsg = 'Invalid YouTube URL. Please check the video link.';
    }
    
    return NextResponse.json(
      { error: errorMsg }, 
      { status: 500 }
    );
  }
}