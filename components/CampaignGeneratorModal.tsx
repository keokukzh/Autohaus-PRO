import React, { useState, useEffect, useCallback } from 'react';
import { type Vehicle, type SocialMediaCampaign } from '../types';
import { generateSocialMediaCampaign, generateSocialImage, generateSocialVideo } from '../services/geminiService';
import { UI_STRINGS } from '../constants';
import { MegaphoneIcon, SparklesIcon, PhotoIcon } from './Icon';
import { useToast } from './ToastProvider';
import { Textarea } from './ui/Textarea';
import { cn } from '../lib/utils';

interface CampaignGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicle: Vehicle | null;
}

const CampaignGeneratorModal: React.FC<CampaignGeneratorModalProps> = ({ isOpen, onClose, vehicle }) => {
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);
  const [campaign, setCampaign] = useState<SocialMediaCampaign | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  
  const [postType, setPostType] = useState<'image' | 'video'>('image');
  const [promptText, setPromptText] = useState('');
  
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoGenerationStatus, setVideoGenerationStatus] = useState('');

  const [isPosting, setIsPosting] = useState(false);

  const { addToast } = useToast();

  const fetchCampaign = useCallback(async () => {
    if (!vehicle) return;
    setIsLoading(true);
    setError(null);
    setCampaign(null);
    setActiveTab(0);
    setGeneratedImageUrl(null);
    setGeneratedVideoUrl(null);
    setPromptText(`Stelle das Auto vor eine moderne Villa bei Sonnenuntergang.`);
    try {
      const result = await generateSocialMediaCampaign(vehicle);
      setCampaign(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ein unbekannter Fehler ist aufgetreten.');
      addToast(e instanceof Error ? e.message : 'Fehler bei Kampagnen-Generierung', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [vehicle, addToast]);

  useEffect(() => {
    if (isOpen) {
      fetchCampaign();
    }
  }, [isOpen, fetchCampaign]);
  
  const handleGenerateImage = useCallback(async () => {
    if (!vehicle?.imageUrls?.[0] || !promptText) return;
    setIsGeneratingImage(true);
    setGeneratedImageUrl(null);
    setError(null);
    try {
        const response = await fetch(vehicle.imageUrls[0]);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = async () => {
            const base64data = (reader.result as string).split(',')[1];
            try {
                const newImageBase64 = await generateSocialImage(base64data, blob.type, promptText);
                setGeneratedImageUrl(`data:image/jpeg;base64,${newImageBase64}`);
                addToast('Bild erfolgreich bearbeitet.', 'success');
            } catch (e) {
                 const msg = e instanceof Error ? e.message : 'Unbekannter Fehler';
                 setError(msg);
                 addToast(msg, 'error');
            } finally {
                 setIsGeneratingImage(false);
            }
        };
    } catch (e) {
        const msg = "Fehler beim Laden des Originalbildes.";
        setError(msg);
        addToast(msg, 'error');
        setIsGeneratingImage(false);
    }
  }, [vehicle, promptText, addToast]);

  const handleGenerateVideo = useCallback(async () => {
    if (!vehicle?.imageUrls?.[0] || !promptText) return;
    setIsGeneratingVideo(true);
    setGeneratedVideoUrl(null);
    setVideoGenerationStatus('');
    setError(null);
    try {
        const response = await fetch(vehicle.imageUrls[0]);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = async () => {
            const base64data = (reader.result as string).split(',')[1];
            try {
                const videoUrl = await generateSocialVideo(
                    base64data, 
                    blob.type, 
                    promptText,
                    (status) => setVideoGenerationStatus(status)
                );
                setGeneratedVideoUrl(videoUrl);
                addToast('Video erfolgreich generiert.', 'success');
            } catch (e) {
                 const msg = e instanceof Error ? e.message : 'Unbekannter Fehler bei der Videogenerierung.';
                 setError(msg);
                 addToast(msg, 'error');
            } finally {
                 setIsGeneratingVideo(false);
                 setVideoGenerationStatus('');
            }
        };
    } catch (e) {
        const msg = "Fehler beim Laden des Originalbildes für das Video.";
        setError(msg);
        addToast(msg, 'error');
        setIsGeneratingVideo(false);
    }
  }, [vehicle, promptText, addToast]);
  
  const handlePost = () => {
      setIsPosting(true);
      setError(null);
      setTimeout(() => {
          setIsPosting(false);
          addToast(`Post "${campaign?.posts[activeTab]?.stage}" erfolgreich gepostet! (Simulation)`, 'success');
      }, 1500);
  };


  const handleClose = () => {
    setIsAnimatingOut(true);
    setTimeout(() => {
      onClose();
      setIsAnimatingOut(false);
    }, 200);
  };
  
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    addToast('Text in die Zwischenablage kopiert!', 'success');
  }

  if (!isOpen || !vehicle) return null;
  
  const currentPost = campaign?.posts[activeTab];
  const primaryImageUrl = vehicle.imageUrls?.[0];

  return (
    <div
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${isAnimatingOut ? 'animate-fade-out-fast' : 'animate-fade-in-fast'}`}
      onClick={handleClose}
    >
      <div
        className={`bg-card rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col ${isAnimatingOut ? 'animate-scale-down-fast' : 'animate-scale-up-fast'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
              <MegaphoneIcon className="w-6 h-6 text-primary" />
              <span>{UI_STRINGS.CAMPAIGN_MODAL_TITLE}</span>
            </h2>
            <p className="text-sm text-text-secondary">{vehicle.title}</p>
          </div>
          <button
            onClick={fetchCampaign}
            disabled={isLoading}
            className="text-xs bg-blue-100 text-blue-600 px-3 py-1.5 rounded-md font-semibold flex items-center space-x-1.5 hover:bg-blue-200 disabled:opacity-60 transition-colors"
          >
            <SparklesIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Neu generieren</span>
          </button>
        </div>

        <div className="p-6 flex-grow overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
            {isLoading && <CampaignSkeleton />}
            {error && !isLoading && <div className="md:col-span-2 text-red-500 text-center p-8 bg-red-50 rounded-lg">{error}</div>}
            {campaign && campaign.posts.length > 0 && (
                <>
                    {/* Left Column: Content */}
                    <div>
                        <div className="flex border-b mb-4">
                            {campaign.posts.map((post, index) => (
                                <button
                                    key={index}
                                    onClick={() => setActiveTab(index)}
                                    className={`px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap border-b-2 ${activeTab === index ? 'border-primary text-primary' : 'border-transparent text-text-secondary hover:bg-secondary'}`}
                                >
                                    Phase {index + 1}: {post.stage}
                                </button>
                            ))}
                        </div>
                         {currentPost && (
                             <div className="space-y-4">
                                <div>
                                    <h3 className="font-semibold text-text-primary mb-2">Inhaltstyp</h3>
                                    <div className="flex items-center gap-2 bg-secondary p-1 rounded-lg">
                                        <ContentTypeButton active={postType === 'image'} onClick={() => setPostType('image')}>{UI_STRINGS.IMAGE_POST}</ContentTypeButton>
                                        <ContentTypeButton active={postType === 'video'} onClick={() => setPostType('video')}>{UI_STRINGS.VIDEO_POST}</ContentTypeButton>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="font-semibold text-text-primary mb-2">Text-Vorschlag</h3>
                                    <div className="relative">
                                      <p className="text-sm text-text-secondary whitespace-pre-wrap bg-secondary p-4 rounded-lg border h-40 overflow-y-auto">{currentPost.caption}</p>
                                      <button onClick={() => handleCopy(currentPost.caption)} className="absolute top-2 right-2 text-xs bg-gray-300 text-text-primary px-2 py-1 rounded-md font-semibold transition-colors hover:bg-gray-400">
                                         Kopieren
                                      </button>
                                    </div>
                                </div>
                                 <div>
                                    <h3 className="font-semibold text-text-primary mb-2">{UI_STRINGS.IMAGE_SUGGESTION}</h3>
                                     <div className="flex items-start gap-3 text-sm text-text-secondary bg-secondary p-4 rounded-lg border">
                                        <PhotoIcon className="w-5 h-5 mt-0.5 flex-shrink-0 text-primary/80" />
                                        <p>{currentPost.imageSuggestion}</p>
                                     </div>
                                </div>
                             </div>
                         )}
                    </div>
                    {/* Right Column: Image & Actions */}
                    <div className="flex flex-col gap-4">
                         <h3 className="font-semibold text-text-primary">Vorschau &amp; Generierung</h3>
                         <div className="aspect-video w-full bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden border">
                            {isGeneratingImage || isGeneratingVideo ? (
                                <div className="flex flex-col items-center text-text-secondary text-center p-4">
                                    <SparklesIcon className="w-10 h-10 animate-spin" />
                                    <p className="mt-2 text-sm font-semibold">{isGeneratingImage ? UI_STRINGS.GENERATING_IMAGE : 'Video wird generiert...'}</p>
                                    {isGeneratingVideo && <p className="mt-1 text-xs">{videoGenerationStatus}</p>}
                                </div>
                             ) : postType === 'video' && generatedVideoUrl ? (
                                <video src={generatedVideoUrl} controls autoPlay loop className="w-full h-full object-cover" />
                             ) : (primaryImageUrl || generatedImageUrl) ? (
                                <img src={generatedImageUrl || primaryImageUrl} alt="Post preview" className="w-full h-full object-cover" />
                             ) : (
                                 <PhotoIcon className="w-16 h-16 text-gray-400" />
                             )}
                        </div>
                        <div className="space-y-2">
                            <Textarea value={promptText} onChange={(e) => setPromptText(e.target.value)} rows={2} placeholder={postType === 'image' ? UI_STRINGS.IMAGE_PROMPT_PLACEHOLDER : 'Beschreiben Sie die gewünschte Video-Szene...'} className="focus:bg-white" />
                            
                            {postType === 'image' ? (
                               <button onClick={handleGenerateImage} disabled={isGeneratingImage || isLoading || !primaryImageUrl} className="w-full bg-blue-100 text-blue-600 font-semibold py-2 px-4 rounded-lg hover:bg-blue-200 transition-colors flex items-center justify-center space-x-2 disabled:opacity-60">
                                    <SparklesIcon className={`w-5 h-5 ${isGeneratingImage ? 'animate-spin' : ''}`} />
                                    <span>{isGeneratingImage ? UI_STRINGS.GENERATING : UI_STRINGS.GENERATE_POST_IMAGE}</span>
                                </button>
                            ) : (
                                <button onClick={handleGenerateVideo} disabled={isGeneratingVideo || isLoading || !primaryImageUrl} className="w-full bg-blue-100 text-blue-600 font-semibold py-2 px-4 rounded-lg hover:bg-blue-200 transition-colors flex items-center justify-center space-x-2 disabled:opacity-60">
                                    <SparklesIcon className={`w-5 h-5 ${isGeneratingVideo ? 'animate-spin' : ''}`} />
                                    <span>{isGeneratingVideo ? 'Generiere...' : UI_STRINGS.GENERATE_VIDEO}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>

        <div className="p-4 bg-secondary/50 border-t flex justify-between items-center">
           <button onClick={handleClose} className="px-6 py-2 rounded-lg bg-gray-200 text-text-secondary font-semibold hover:bg-gray-300 transition-colors">
            Schliessen
          </button>
          <button onClick={handlePost} disabled={isPosting || isLoading} className="px-6 py-2 rounded-lg bg-primary text-white font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center gap-2">
            {/* FIX: Corrected invalid SVG path data by replacing '*' with a space. */}
            {isPosting && <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
            {isPosting ? 'Wird gepostet...' : `Posten (${currentPost?.stage || ''})`}
          </button>
        </div>
      </div>
    </div>
  );
};

const ContentTypeButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={cn(
            'w-full text-center py-1.5 text-sm font-semibold rounded-md transition-colors',
            active ? 'bg-card shadow-sm text-primary' : 'text-text-secondary hover:bg-card/50'
        )}
    >
        {children}
    </button>
);

const SkeletonBase = ({ className }: { className?: string }) => (
  <div className={`bg-gray-200 rounded animate-pulse ${className}`} />
);

const CampaignSkeleton: React.FC = () => (
     <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column Skeleton */}
        <div className="space-y-6">
            <div className="flex border-b mb-4 gap-2">
                <SkeletonBase className="h-9 w-28" />
                <SkeletonBase className="h-9 w-28" />
                <SkeletonBase className="h-9 w-28" />
            </div>
            <div>
                <SkeletonBase className="h-5 w-24 mb-2" />
                <SkeletonBase className="h-32 w-full" />
            </div>
            <div>
                <SkeletonBase className="h-5 w-32 mb-2" />
                <SkeletonBase className="h-16 w-full" />
            </div>
        </div>
        {/* Right Column Skeleton */}
        <div className="space-y-4">
            <SkeletonBase className="h-5 w-40" />
            <SkeletonBase className="aspect-video w-full" />
            <SkeletonBase className="h-16 w-full" />
            <SkeletonBase className="h-10 w-full" />
        </div>
    </div>
);


export default CampaignGeneratorModal;