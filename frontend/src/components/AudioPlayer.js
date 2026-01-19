import React, { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Play, Pause, X, Download, Volume2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const AudioPlayer = ({ story, onClose }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);

  useEffect(() => {
    // Auto-play when opened
    if (audioRef.current) {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [story]);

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

  const handleProgressChange = (value) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value[0];
      setProgress(value[0]);
    }
  };

  const handleVolumeChange = (value) => {
    if (audioRef.current) {
      audioRef.current.volume = value[0];
      setVolume(value[0]);
    }
  };

  const formatTime = (time) => {
    if (!time || isNaN(time)) return '0:00';
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-2xl bg-card/95 backdrop-blur-xl border border-border/50 rounded-2xl shadow-2xl p-4 z-50 audio-player-glass"
      data-testid="audio-player"
    >
      <audio
        ref={audioRef}
        src={`${API_URL}${story.audio_url}`}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex items-center gap-4">
        {/* Play/Pause */}
        <Button
          size="sm"
          className="w-10 h-10 rounded-full shrink-0"
          onClick={togglePlayPause}
          data-testid="player-play-btn"
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" />
          )}
        </Button>

        {/* Info & Progress */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate mb-2" data-testid="player-title">
            {story.title}
          </p>
          <div className="flex items-center gap-3">
            <Slider
              value={[progress]}
              max={duration || 100}
              step={0.1}
              onValueChange={handleProgressChange}
              className="flex-1"
              data-testid="player-progress"
            />
            <span className="text-xs text-muted-foreground shrink-0 w-20 text-right">
              {formatTime(progress)} / {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Volume */}
        <div className="hidden sm:flex items-center gap-2 w-24">
          <Volume2 className="w-4 h-4 text-muted-foreground shrink-0" />
          <Slider
            value={[volume]}
            max={1}
            step={0.01}
            onValueChange={handleVolumeChange}
            className="flex-1"
            data-testid="player-volume"
          />
        </div>

        {/* Download */}
        <Button
          variant="ghost"
          size="sm"
          asChild
          data-testid="player-download-btn"
        >
          <a href={`${API_URL}${story.audio_url}`} download={`${story.title}.mp3`}>
            <Download className="w-4 h-4" />
          </a>
        </Button>

        {/* Close */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          data-testid="player-close-btn"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default AudioPlayer;
