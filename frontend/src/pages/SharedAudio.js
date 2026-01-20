import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getSharedAudio } from '../lib/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Slider } from '../components/ui/slider';
import { Headphones, Play, Pause, Loader2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const SharedAudio = () => {
  const { shareLink } = useParams();
  const [audioData, setAudioData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    fetchSharedAudio();
  }, [shareLink]);

  const fetchSharedAudio = async () => {
    try {
      const response = await getSharedAudio(shareLink);
      setAudioData(response.data);
    } catch (err) {
      setError('Audio not found or link expired');
    } finally {
      setLoading(false);
    }
  };

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSliderChange = (value) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setProgress(value[0]);
    }
  };

  const formatTime = (time) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6" data-testid="shared-error">
        <div className="text-center">
          <Headphones className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-xl font-medium mb-2">Audio not found</h1>
          <p className="text-muted-foreground mb-6">{error}</p>
          <Link to="/">
            <Button className="rounded-full">Go to StoryWave</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="shared-audio-page">
      {/* Header */}
      <nav className="border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <Headphones className="w-6 h-6 text-primary" strokeWidth={1.5} />
            <span className="font-display text-xl font-semibold">StoryWave</span>
          </Link>
          <Link to="/signup">
            <Button className="rounded-full" data-testid="create-own-btn">Create Your Own</Button>
          </Link>
        </div>
      </nav>

      <main className="max-w-2xl mx-auto px-6 py-16">
        <div className="text-center mb-8">
          <span className="inline-block px-3 py-1 text-xs bg-primary/10 text-primary rounded-full mb-4">
            Shared Audio
          </span>
          <h1 className="font-display text-2xl font-semibold mb-2 text-foreground" data-testid="shared-title">
            {audioData.title}
          </h1>
          <p className="text-sm text-muted-foreground">
            {audioData.word_count} words • {audioData.genre} • {audioData.mood}
          </p>
        </div>

        <Card className="border-border/50">
          <CardContent className="p-8">
            <audio
              ref={audioRef}
              src={`${API_URL}${audioData.audio_url}`}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={() => setIsPlaying(false)}
            />

            <div className="flex flex-col items-center gap-6">
              <Button
                size="lg"
                className="w-16 h-16 rounded-full"
                onClick={togglePlayPause}
                data-testid="play-pause-btn"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6 ml-1" />
                )}
              </Button>

              <div className="w-full space-y-2">
                <Slider
                  value={[progress]}
                  max={duration || 100}
                  step={0.1}
                  onValueChange={handleSliderChange}
                  className="w-full"
                  data-testid="progress-slider"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{formatTime(progress)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-8">
          <p className="text-sm text-muted-foreground mb-4">
            Want to create your own story audio?
          </p>
          <Link to="/signup">
            <Button variant="outline" className="rounded-full">
              Get Started Free
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default SharedAudio;
