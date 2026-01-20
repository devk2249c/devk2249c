import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { createStory, getStories, deleteStory, generateAudio, uploadTextFile } from '../lib/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { 
  Headphones, LogOut, Plus, Trash2, Loader2, Upload, 
  Mic, Play, Pause, Download, Share2, Clock, Crown
} from 'lucide-react';
import { toast } from 'sonner';
import AudioPlayer from '../components/AudioPlayer';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const Dashboard = () => {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [generating, setGenerating] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [currentAudio, setCurrentAudio] = useState(null);
  
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [genre, setGenre] = useState('fantasy');
  const [mood, setMood] = useState('calm');
  const [voice, setVoice] = useState('female');

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const remainingGenerations = user?.is_premium ? '∞' : Math.max(0, 2 - (user?.daily_usage || 0));

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      const response = await getStories();
      setStories(response.data);
    } catch (error) {
      toast.error('Failed to load stories');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCreateStory = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('Please enter title and content');
      return;
    }
    setCreating(true);
    try {
      const response = await createStory({ title, content, genre, mood, voice });
      setStories([response.data, ...stories]);
      resetForm();
      setShowEditor(false);
      toast.success('Story saved!');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create story');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteStory = async (storyId) => {
    if (!window.confirm('Delete this story?')) return;
    try {
      await deleteStory(storyId);
      setStories(stories.filter(s => s.id !== storyId));
      if (currentAudio?.id === storyId) setCurrentAudio(null);
      toast.success('Story deleted');
    } catch (error) {
      toast.error('Failed to delete story');
    }
  };

  const handleGenerateAudio = async (storyId) => {
    if (!user?.is_premium && user?.daily_usage >= 2) {
      toast.error('Daily limit reached. Upgrade to Pro for unlimited access.');
      return;
    }
    setGenerating(storyId);
    try {
      const response = await generateAudio(storyId);
      const updatedStories = stories.map(s => 
        s.id === storyId 
          ? { ...s, audio_url: response.data.audio_url, share_link: response.data.share_link }
          : s
      );
      setStories(updatedStories);
      await refreshUser();
      toast.success(response.data.message);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Audio generation failed');
    } finally {
      setGenerating(null);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const response = await uploadTextFile(file);
      setContent(response.data.content);
      setTitle(file.name.replace(/\.(txt|docx)$/, ''));
      toast.success(`Loaded ${response.data.word_count} words`);
    } catch (error) {
      toast.error('Failed to read file');
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setGenre('fantasy');
    setMood('calm');
    setVoice('female');
  };

  const copyShareLink = (shareLink) => {
    const url = `${window.location.origin}/share/${shareLink}`;
    navigator.clipboard.writeText(url);
    toast.success('Share link copied!');
  };

  return (
    <div className="min-h-screen bg-background" data-testid="dashboard-page">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Headphones className="w-6 h-6 text-primary" strokeWidth={1.5} />
            <span className="font-display text-xl font-semibold">StoryWave</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="text-sm text-muted-foreground flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span data-testid="remaining-generations">
                {remainingGenerations} generations left today
              </span>
            </div>
            {!user?.is_premium && (
              <Link to="/pricing">
                <Button variant="outline" size="sm" className="rounded-full" data-testid="upgrade-btn">
                  <Crown className="w-4 h-4 mr-1" />
                  Upgrade
                </Button>
              </Link>
            )}
            <Button variant="ghost" size="sm" onClick={handleLogout} data-testid="logout-btn">
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="font-display text-2xl font-semibold mb-1 text-foreground" data-testid="welcome-message">
            Welcome, {user?.name}
          </h1>
          <p className="text-muted-foreground text-sm">
            Create and manage your story audio
          </p>
        </div>

        {/* New Story Button */}
        {!showEditor && (
          <Button 
            onClick={() => setShowEditor(true)} 
            className="mb-8 rounded-full"
            data-testid="new-story-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Chapter
          </Button>
        )}

        {/* Editor */}
        {showEditor && (
          <Card className="mb-8 border-border/50" data-testid="story-editor">
            <CardHeader className="pb-4">
              <CardTitle className="font-display text-lg text-foreground">New Chapter</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateStory} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="Chapter title..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    data-testid="story-title-input"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="content">Content</Label>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground" data-testid="word-count">
                        {wordCount} words
                      </span>
                      <Button 
                        type="button" 
                        variant="ghost" 
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        data-testid="upload-file-btn"
                      >
                        <Upload className="w-4 h-4 mr-1" />
                        Upload
                      </Button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt,.docx"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </div>
                  </div>
                  <Textarea
                    id="content"
                    placeholder="Paste or write your chapter here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="min-h-[300px] font-editor text-base leading-relaxed resize-none"
                    data-testid="story-content-input"
                  />
                </div>

                {/* Settings */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Genre</Label>
                    <Select value={genre} onValueChange={setGenre}>
                      <SelectTrigger data-testid="genre-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fantasy">Fantasy</SelectItem>
                        <SelectItem value="romance">Romance</SelectItem>
                        <SelectItem value="thriller">Thriller</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Mood</Label>
                    <Select value={mood} onValueChange={setMood}>
                      <SelectTrigger data-testid="mood-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="calm">Calm</SelectItem>
                        <SelectItem value="emotional">Emotional</SelectItem>
                        <SelectItem value="tense">Tense</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Voice</Label>
                    <Select value={voice} onValueChange={setVoice}>
                      <SelectTrigger data-testid="voice-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="male">Male</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button 
                    type="submit" 
                    className="rounded-full" 
                    disabled={creating}
                    data-testid="save-story-btn"
                  >
                    {creating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Save Chapter'
                    )}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="rounded-full"
                    onClick={() => { resetForm(); setShowEditor(false); }}
                    data-testid="cancel-btn"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Stories List */}
        <div className="space-y-4">
          <h2 className="font-display text-lg font-medium text-foreground">Your Chapters</h2>
          
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : stories.length === 0 ? (
            <Card className="border-border/50 border-dashed">
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">No chapters yet</p>
                <Button 
                  onClick={() => setShowEditor(true)} 
                  variant="outline" 
                  className="rounded-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create your first chapter
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {stories.map((story) => (
                <Card key={story.id} className="border-border/50" data-testid={`story-card-${story.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium mb-1 truncate text-foreground">{story.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                          {story.word_count} words • {story.genre} • {story.mood} • {story.voice} voice
                        </p>
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {story.content.substring(0, 200)}...
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {story.audio_url ? (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setCurrentAudio(story)}
                              data-testid={`play-btn-${story.id}`}
                            >
                              <Play className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                              data-testid={`download-btn-${story.id}`}
                            >
                              <a href={`${API_URL}${story.audio_url}`} download>
                                <Download className="w-4 h-4" />
                              </a>
                            </Button>
                            {story.share_link && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => copyShareLink(story.share_link)}
                                data-testid={`share-btn-${story.id}`}
                              >
                                <Share2 className="w-4 h-4" />
                              </Button>
                            )}
                          </>
                        ) : (
                          <Button
                            size="sm"
                            className="rounded-full"
                            onClick={() => handleGenerateAudio(story.id)}
                            disabled={generating === story.id}
                            data-testid={`generate-btn-${story.id}`}
                          >
                            {generating === story.id ? (
                              <>
                                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                                Generating...
                              </>
                            ) : (
                              <>
                                <Mic className="w-4 h-4 mr-1" />
                                Generate Audio
                              </>
                            )}
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteStory(story.id)}
                          data-testid={`delete-btn-${story.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Audio Player */}
      {currentAudio && (
        <AudioPlayer 
          story={currentAudio} 
          onClose={() => setCurrentAudio(null)} 
        />
      )}
    </div>
  );
};

export default Dashboard;
