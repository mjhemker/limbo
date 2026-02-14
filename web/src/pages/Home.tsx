import { useState, FormEvent, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDailyPrompt, useUserResponse, useSubmitResponse } from '../hooks/usePrompts';
import './Home.css';

type ResponseMode = 'select' | 'text' | 'image' | 'audio';

export default function Home() {
  const { user, signOut } = useAuth();
  const { data: dailyPrompt, isLoading: promptLoading } = useDailyPrompt();
  const { data: userResponse, isLoading: responseLoading } = useUserResponse(dailyPrompt?.id);
  const submitResponse = useSubmitResponse();

  const [mode, setMode] = useState<ResponseMode>('select');
  const [responseText, setResponseText] = useState('');
  const [caption, setCaption] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!dailyPrompt || !responseText.trim()) return;

    await submitResponse.mutateAsync({
      promptId: dailyPrompt.id,
      text: responseText,
    });

    setResponseText('');
    setMode('select');
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleFileSelect(file);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (promptLoading || responseLoading) {
    return (
      <div className="container">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  if (userResponse) {
    return (
      <div className="daily-container">
        <header className="top-nav">
          <div className="nav-links">
            <a href="#">Home</a>
            <a href="#">Explore</a>
            <a href="#">Groups</a>
            <a href="#">Profile</a>
          </div>
          <button onClick={handleSignOut} className="btn-signout">
            Sign Out
          </button>
        </header>

        <main className="daily-main">
          <h2 className="daily-header">The Daily</h2>

          <div className="prompt-box">
            <h1 className="prompt-question">{dailyPrompt?.text}</h1>

            <div className="response-display-box">
              <h4>Your Response:</h4>
              <p>{userResponse.content.text}</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="daily-container">
      <header className="top-nav">
        <div className="nav-links">
          <a href="#">Home</a>
          <a href="#">Explore</a>
          <a href="#">Groups</a>
          <a href="#">Profile</a>
        </div>
        <button onClick={handleSignOut} className="btn-signout">
          Sign Out
        </button>
      </header>

      <main className="daily-main">
        <h2 className="daily-header">The Daily</h2>

        <div className="prompt-box">
          <h1 className="prompt-question">{dailyPrompt?.text}</h1>

          {mode === 'select' && (
            <div className="mode-selection">
              <button className="mode-btn" onClick={() => setMode('audio')}>
                <svg className="mode-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
                <span>Talk about it!</span>
              </button>

              <button className="mode-btn mode-btn-filled" onClick={() => setMode('image')}>
                <svg className="mode-icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm16 2H4v12h16V6zM8 10l4 4 4-5 4 6H4l4-5z"/>
                </svg>
                <span>Add an Image!</span>
              </button>

              <button className="mode-btn" onClick={() => setMode('text')}>
                <svg className="mode-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                <span>Write about it!</span>
              </button>
            </div>
          )}

          {mode === 'text' && (
            <div className="response-content">
              <form onSubmit={handleSubmit} className="text-response-form">
                <textarea
                  className="response-textarea"
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Write your response..."
                  rows={8}
                  required
                />
                <button type="submit" className="btn-submit" disabled={submitResponse.isPending}>
                  {submitResponse.isPending ? 'Submitting...' : 'Submit Response'}
                </button>
              </form>

              <div className="or-divider">OR</div>

              <div className="alt-options">
                <button className="alt-btn" onClick={() => setMode('image')}>
                  <svg className="alt-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm16 2H4v12h16V6zM8 10l4 4 4-5 4 6H4l4-5z"/>
                  </svg>
                  <span>Add an Image!</span>
                </button>

                <button className="alt-btn" onClick={() => setMode('audio')}>
                  <svg className="alt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  <span>Talk about it!</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'image' && (
            <div className="response-content">
              <div className="image-upload-area">
                <div
                  className="dropzone"
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {selectedFile ? (
                    <div className="file-preview">
                      <p>✓ {selectedFile.name}</p>
                    </div>
                  ) : (
                    <>
                      <p>Drag and Drop File</p>
                      <p className="or-text">or</p>
                      <button type="button" className="choose-file-btn">
                        Choose File from Computer
                      </button>
                    </>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                    style={{ display: 'none' }}
                  />
                </div>

                <div className="and-divider">AND</div>

                <div className="caption-area">
                  <label htmlFor="caption">Write a caption...</label>
                  <textarea
                    id="caption"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Type your caption here"
                    rows={4}
                  />
                </div>
              </div>

              <div className="or-divider">OR</div>

              <div className="alt-options">
                <button className="alt-btn" onClick={() => setMode('text')}>
                  <svg className="alt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  <span>Write about it!</span>
                </button>

                <button className="alt-btn" onClick={() => setMode('audio')}>
                  <svg className="alt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  <span>Talk about it!</span>
                </button>
              </div>
            </div>
          )}

          {mode === 'audio' && (
            <div className="response-content">
              <div className="audio-content">
                <button
                  className={`mic-button ${isRecording ? 'recording' : ''}`}
                  onClick={() => setIsRecording(!isRecording)}
                >
                  <svg className="mic-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  <span>{isRecording ? 'Click to Stop' : 'Click to Start'}</span>
                </button>

                <div className="arrow">→</div>

                <div className="transcription-box">
                  <label>Transcription</label>
                  <div className="transcription-content">
                    {transcription || (isRecording ? 'Listening...' : 'Transcription will go here...')}
                  </div>
                </div>
              </div>

              <div className="or-divider">OR</div>

              <div className="alt-options">
                <button className="alt-btn" onClick={() => setMode('image')}>
                  <svg className="alt-icon" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2zm16 2H4v12h16V6zM8 10l4 4 4-5 4 6H4l4-5z"/>
                  </svg>
                  <span>Add an Image!</span>
                </button>

                <button className="alt-btn" onClick={() => setMode('text')}>
                  <svg className="alt-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  <span>Write about it!</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
