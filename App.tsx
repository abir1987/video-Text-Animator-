
import React, { useState, useRef, useCallback } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { VideoPreview } from './components/VideoPreview';
import { Header } from './components/Header';
import { ExportModal } from './components/ExportModal';
import { TextLine, Style, Animation } from './types';
import { useVideoProcessor } from './hooks/useVideoProcessor';
import { UploadIcon } from './components/icons';

const App: React.FC = () => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [videoDuration, setVideoDuration] = useState<number>(0);
    const [currentTime, setCurrentTime] = useState<number>(0);

    const [textLines, setTextLines] = useState<TextLine[]>([]);
    const [selectedLineId, setSelectedLineId] = useState<string | null>(null);

    const [styles, setStyles] = useState<Record<string, Style>>({});
    const [animations, setAnimations] = useState<Record<string, Animation>>({});

    const [isExporting, setIsExporting] = useState<boolean>(false);
    const [exportProgress, setExportProgress] = useState<number>(0);
    const [exportedUrl, setExportedUrl] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);
    const { exportVideo } = useVideoProcessor();

    const handleVideoUpload = (file: File) => {
        setVideoFile(file);
        const url = URL.createObjectURL(file);
        setVideoUrl(url);
        // Reset state for new video
        setTextLines([]);
        setSelectedLineId(null);
        setStyles({});
        setAnimations({});
        setCurrentTime(0);
    };

    const handleTimeUpdate = (time: number) => {
        setCurrentTime(time);
    };

    const handleDurationChange = (duration: number) => {
        setVideoDuration(duration);
    };

    const updateTextLines = useCallback((newText: string) => {
        const lines = newText.split('\n').filter(line => line.trim() !== '');
        const newTextLines: TextLine[] = lines.map((text, index) => {
            const id = `line-${Date.now()}-${index}`;
            return {
                id,
                text,
                startTime: index * 3,
                endTime: index * 3 + 3,
            };
        });
        setTextLines(newTextLines);

        const newStyles: Record<string, Style> = {};
        const newAnims: Record<string, Animation> = {};
        newTextLines.forEach(line => {
            newStyles[line.id] = {
                fontFamily: 'Poppins',
                fontSize: 48,
                color: '#FFFFFF',
                textAlign: 'center',
                backgroundColor: 'rgba(0,0,0,0.5)',
                strokeColor: '#000000',
                strokeWidth: 0,
                shadowColor: '#000000',
                shadowBlur: 0,
            };
            newAnims[line.id] = {
                type: 'fadeIn',
                duration: 500,
            };
        });
        setStyles(newStyles);
        setAnimations(newAnims);
        if (newTextLines.length > 0) {
            setSelectedLineId(newTextLines[0].id);
        } else {
            setSelectedLineId(null);
        }
    }, []);

    const updateLineTime = (id: string, start: number, end: number) => {
        setTextLines(prev => prev.map(line => line.id === id ? { ...line, startTime: start, endTime: end } : line));
    };

    const updateStyle = (id: string, newStyle: Partial<Style>) => {
        setStyles(prev => ({
            ...prev,
            [id]: { ...prev[id], ...newStyle }
        }));
    };

    const updateAnimation = (id: string, newAnim: Partial<Animation>) => {
        setAnimations(prev => ({
            ...prev,
            [id]: { ...prev[id], ...newAnim }
        }));
    };

    const handleExport = async () => {
        if (!videoFile) return;
        setIsExporting(true);
        setExportProgress(0);
        setExportedUrl(null);
        
        try {
            const url = await exportVideo(videoFile, textLines, styles, animations, (p) => setExportProgress(p));
            setExportedUrl(url);
        } catch (error) {
            console.error("Export failed:", error);
            // Show an error to the user
        } finally {
            // Keep modal open to show result
        }
    };
    
    const closeExportModal = () => {
        setIsExporting(false);
        setExportProgress(0);
        setExportedUrl(null);
    };

    const selectedStyle = selectedLineId ? styles[selectedLineId] : undefined;
    const selectedAnimation = selectedLineId ? animations[selectedLineId] : undefined;

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col">
            <Header />
            <main className="flex-grow flex flex-col md:flex-row p-4 gap-4">
                <div className="w-full md:w-1/3 lg:w-1/4 bg-gray-800 rounded-lg shadow-xl overflow-hidden flex flex-col">
                    <ControlPanel
                        onVideoUpload={handleVideoUpload}
                        onTextChange={updateTextLines}
                        textLines={textLines}
                        selectedLineId={selectedLineId}
                        onSelectLine={setSelectedLineId}
                        videoDuration={videoDuration}
                        onUpdateTime={updateLineTime}
                        selectedStyle={selectedStyle}
                        onUpdateStyle={selectedLineId ? (s) => updateStyle(selectedLineId, s) : undefined}
                        selectedAnimation={selectedAnimation}
                        onUpdateAnimation={selectedLineId ? (a) => updateAnimation(selectedLineId, a) : undefined}
                        onExport={handleExport}
                        hasVideo={!!videoFile}
                    />
                </div>
                <div className="w-full md:w-2/3 lg:w-3/4 bg-black rounded-lg shadow-xl flex items-center justify-center aspect-video relative">
                    {videoUrl ? (
                        <VideoPreview
                            ref={videoRef}
                            videoUrl={videoUrl}
                            onTimeUpdate={handleTimeUpdate}
                            onDurationChange={handleDurationChange}
                            textLines={textLines}
                            styles={styles}
                            animations={animations}
                            currentTime={currentTime}
                        />
                    ) : (
                        <div className="text-gray-400 flex flex-col items-center gap-4">
                            <UploadIcon className="w-16 h-16"/>
                            <span className="text-xl">Upload a video to get started</span>
                        </div>
                    )}
                </div>
            </main>
            {isExporting && (
                <ExportModal
                    progress={exportProgress}
                    exportedUrl={exportedUrl}
                    onClose={closeExportModal}
                />
            )}
        </div>
    );
};

export default App;
