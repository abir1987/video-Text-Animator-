
import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState, useMemo } from 'react';
import { TextLine, Style, Animation } from '../types';

interface VideoPreviewProps {
    videoUrl: string;
    onTimeUpdate: (time: number) => void;
    onDurationChange: (duration: number) => void;
    textLines: TextLine[];
    styles: Record<string, Style>;
    animations: Record<string, Animation>;
    currentTime: number;
}

const useTypewriter = (text: string, speed: number, start: boolean) => {
    const [displayText, setDisplayText] = useState('');

    useEffect(() => {
        setDisplayText('');
        if (start) {
            let i = 0;
            const typingInterval = setInterval(() => {
                if (i < text.length) {
                    setDisplayText(prev => prev + text.charAt(i));
                    i++;
                } else {
                    clearInterval(typingInterval);
                }
            }, speed);

            return () => {
                clearInterval(typingInterval);
            };
        }
    }, [text, speed, start]);

    return displayText;
};


const AnimatedTextLine: React.FC<{
    line: TextLine;
    style: Style;
    animation: Animation;
    isSubtitled: boolean;
}> = ({ line, style, animation, isSubtitled }) => {
    const animationClasses = useMemo(() => {
        if (!isSubtitled) {
            switch(animation.type) {
                case 'fadeIn': return 'opacity-0';
                case 'slideUp': return 'opacity-0 translate-y-10';
                case 'zoomIn': return 'opacity-0 scale-50';
                case 'bounceIn': return 'opacity-0 scale-75';
                default: return 'opacity-0';
            }
        }
        
        switch(animation.type) {
            case 'fadeIn': return 'opacity-100';
            case 'slideUp': return 'opacity-100 translate-y-0';
            case 'zoomIn': return 'opacity-100 scale-100';
            case 'bounceIn': return 'opacity-100 scale-100';
            default: return 'opacity-100';
        }
    }, [isSubtitled, animation.type]);

    const transitionClasses = useMemo(() => {
        if (animation.type === 'bounceIn') {
             return `transition-all ease-in-out transform`;
        }
        return `transition-all ease-out transform`;
    }, [animation.type]);

    const durationStyle = {
        transitionDuration: `${animation.duration}ms`,
        animation: isSubtitled && animation.type === 'bounceIn' ? `bounce-in ${animation.duration}ms forwards` : 'none',
    };

    const textStyle: React.CSSProperties = {
        fontFamily: style.fontFamily,
        fontSize: `${style.fontSize}px`,
        color: style.color,
        backgroundColor: style.backgroundColor,
        textAlign: style.textAlign,
        textShadow: style.shadowBlur > 0 ? `${style.shadowColor} 0px 0px ${style.shadowBlur}px` : 'none',
        WebkitTextStroke: style.strokeWidth > 0 ? `${style.strokeWidth}px ${style.strokeColor}` : 'none',
    };

    const displayedText = useTypewriter(line.text, 50, isSubtitled && animation.type === 'typewriter');
    
    return (
        <div 
          className={`absolute bottom-10 left-1/2 -translate-x-1/2 w-full px-4 ${transitionClasses} ${animationClasses}`}
          style={{ ...durationStyle, ...textStyle, padding: '1rem', borderRadius: '8px' }}
        >
          {animation.type === 'typewriter' ? displayedText : line.text}
          <style>{`
            @keyframes bounce-in {
                0% { transform: scale(0.75); opacity: 0; }
                50% { transform: scale(1.05); }
                70% { transform: scale(0.95); }
                100% { transform: scale(1); opacity: 1; }
            }
          `}</style>
        </div>
    );
};

export const VideoPreview = forwardRef<HTMLVideoElement, VideoPreviewProps>(({
    videoUrl,
    onTimeUpdate,
    onDurationChange,
    textLines,
    styles,
    animations,
    currentTime
}, ref) => {
    const localVideoRef = useRef<HTMLVideoElement>(null);

    useImperativeHandle(ref, () => localVideoRef.current as HTMLVideoElement);

    useEffect(() => {
        const video = localVideoRef.current;
        if (!video) return;

        const handleTimeUpdate = () => onTimeUpdate(video.currentTime);
        const handleDurationChange = () => onDurationChange(video.duration);

        video.addEventListener('timeupdate', handleTimeUpdate);
        video.addEventListener('durationchange', handleDurationChange);

        return () => {
            video.removeEventListener('timeupdate', handleTimeUpdate);
            video.removeEventListener('durationchange', handleDurationChange);
        };
    }, [videoUrl, onTimeUpdate, onDurationChange]);

    return (
        <div className="w-full h-full relative overflow-hidden bg-black">
            <video ref={localVideoRef} src={videoUrl} controls className="w-full h-full object-contain" />
            <div className="absolute inset-0 pointer-events-none">
                {textLines.map(line => (
                    <AnimatedTextLine
                        key={line.id}
                        line={line}
                        style={styles[line.id]}
                        animation={animations[line.id]}
                        isSubtitled={currentTime >= line.startTime && currentTime < line.endTime}
                    />
                ))}
            </div>
        </div>
    );
});
