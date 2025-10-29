
import React, { useState } from 'react';
import { TextLine, Style, Animation, AnimationType, TextAlign } from '../types';
import { VideoIcon, TextIcon, PaletteIcon, SparklesIcon, TimelineIcon, ExportIcon } from './icons';

interface ControlPanelProps {
    onVideoUpload: (file: File) => void;
    onTextChange: (text: string) => void;
    textLines: TextLine[];
    selectedLineId: string | null;
    onSelectLine: (id: string) => void;
    videoDuration: number;
    onUpdateTime: (id: string, start: number, end: number) => void;
    selectedStyle?: Style;
    onUpdateStyle?: (style: Partial<Style>) => void;
    selectedAnimation?: Animation;
    onUpdateAnimation?: (animation: Partial<Animation>) => void;
    onExport: () => void;
    hasVideo: boolean;
}

type Tab = 'video' | 'text' | 'timeline' | 'style' | 'animation';

export const ControlPanel: React.FC<ControlPanelProps> = ({
    onVideoUpload,
    onTextChange,
    textLines,
    selectedLineId,
    onSelectLine,
    videoDuration,
    onUpdateTime,
    selectedStyle,
    onUpdateStyle,
    selectedAnimation,
    onUpdateAnimation,
    onExport,
    hasVideo
}) => {
    const [activeTab, setActiveTab] = useState<Tab>('video');
    
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            onVideoUpload(file);
            setActiveTab('text');
        }
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'video':
                return (
                    <div className="p-4">
                        <label htmlFor="video-upload" className="cursor-pointer bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg w-full text-center block transition duration-300 shadow-md hover:shadow-lg">
                            Upload Video
                        </label>
                        <input id="video-upload" type="file" className="hidden" accept="video/*" onChange={handleFileChange} />
                    </div>
                );
            case 'text':
                return (
                    <div className="p-4">
                        <textarea
                            className="w-full h-40 p-2 bg-gray-900 border border-gray-600 rounded-md focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            placeholder="Enter your poem or text here, one line per line..."
                            onChange={(e) => onTextChange(e.target.value)}
                        />
                    </div>
                );
            case 'timeline':
                 return (
                    <div className="p-4 space-y-4">
                         <h3 className="text-lg font-semibold text-gray-300 mb-2">Timeline Control</h3>
                         {textLines.length > 0 ? textLines.map(line => (
                            <div key={line.id} className={`p-3 rounded-lg cursor-pointer transition ${selectedLineId === line.id ? 'bg-indigo-900/50 ring-2 ring-indigo-500' : 'bg-gray-700 hover:bg-gray-600'}`} onClick={() => onSelectLine(line.id)}>
                                 <p className="font-medium truncate text-white">{line.text}</p>
                                 <div className="flex items-center gap-2 mt-2">
                                     <label className="text-xs text-gray-400">Start (s)</label>
                                     <input type="number" step="0.1" min="0" max={videoDuration} value={line.startTime} onChange={e => onUpdateTime(line.id, parseFloat(e.target.value), line.endTime)} className="w-full bg-gray-900 p-1 rounded border border-gray-600 text-sm"/>
                                     <label className="text-xs text-gray-400">End (s)</label>
                                     <input type="number" step="0.1" min="0" max={videoDuration} value={line.endTime} onChange={e => onUpdateTime(line.id, line.startTime, parseFloat(e.target.value))} className="w-full bg-gray-900 p-1 rounded border border-gray-600 text-sm"/>
                                 </div>
                             </div>
                         )) : <p className="text-gray-500 text-center">Add some text to see the timeline.</p>}
                     </div>
                 );
            case 'style':
                if (!selectedLineId || !selectedStyle || !onUpdateStyle) return <p className="p-4 text-gray-500">Select a text line to edit its style.</p>;
                return <StyleEditor style={selectedStyle} onUpdate={onUpdateStyle} />;
            case 'animation':
                if (!selectedLineId || !selectedAnimation || !onUpdateAnimation) return <p className="p-4 text-gray-500">Select a text line to edit its animation.</p>;
                return <AnimationEditor animation={selectedAnimation} onUpdate={onUpdateAnimation} />;
            default:
                return null;
        }
    };
    
    const TabButton = ({ tab, icon, label }: { tab: Tab, icon: React.ReactNode, label: string }) => (
        <button
            onClick={() => setActiveTab(tab)}
            className={`flex flex-col items-center justify-center p-2 flex-1 text-xs transition duration-200 ${activeTab === tab ? 'text-indigo-400' : 'text-gray-400 hover:text-white'}`}
        >
            {icon}
            {label}
        </button>
    );

    return (
        <div className="h-full flex flex-col">
            <div className="flex-grow overflow-y-auto">
                {renderTabContent()}
            </div>
            <div className="flex-shrink-0 border-t border-gray-700 bg-gray-800/50">
                 <div className="flex justify-around items-center">
                    <TabButton tab="video" icon={<VideoIcon className="w-5 h-5 mb-1"/>} label="Video" />
                    <TabButton tab="text" icon={<TextIcon className="w-5 h-5 mb-1"/>} label="Text" />
                    <TabButton tab="timeline" icon={<TimelineIcon className="w-5 h-5 mb-1"/>} label="Timeline" />
                    <TabButton tab="style" icon={<PaletteIcon className="w-5 h-5 mb-1"/>} label="Style" />
                    <TabButton tab="animation" icon={<SparklesIcon className="w-5 h-5 mb-1"/>} label="Animation" />
                </div>
            </div>
             <div className="p-4 border-t border-gray-700">
                <button
                    onClick={onExport}
                    disabled={!hasVideo}
                    className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-md hover:shadow-lg disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                    <ExportIcon className="w-5 h-5" />
                    Export Video
                </button>
            </div>
        </div>
    );
};

const StyleEditor: React.FC<{ style: Style, onUpdate: (style: Partial<Style>) => void }> = ({ style, onUpdate }) => {
    const fonts = ['Poppins', 'Roboto', 'Hind Siliguri', 'Baloo Da 2'];
    const textAligns: { value: TextAlign, label: string }[] = [{ value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }];
    return (
        <div className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400">Font</label>
                    <select value={style.fontFamily} onChange={e => onUpdate({ fontFamily: e.target.value })} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500">
                        {fonts.map(f => <option key={f} value={f} style={{fontFamily: f}}>{f}</option>)}
                    </select>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-400">Alignment</label>
                    <select value={style.textAlign} onChange={e => onUpdate({ textAlign: e.target.value as TextAlign })} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500">
                        {textAligns.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                    </select>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400">Font Size: {style.fontSize}px</label>
                <input type="range" min="12" max="128" value={style.fontSize} onChange={e => onUpdate({ fontSize: parseInt(e.target.value) })} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400">Text Color</label>
                    <input type="color" value={style.color} onChange={e => onUpdate({ color: e.target.value })} className="mt-1 w-full h-10 p-1 bg-gray-900 border border-gray-600 rounded-md cursor-pointer"/>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-400">BG Color</label>
                    <input type="color" value={style.backgroundColor.slice(0, 7)} onChange={e => onUpdate({ backgroundColor: e.target.value + '80' })} className="mt-1 w-full h-10 p-1 bg-gray-900 border border-gray-600 rounded-md cursor-pointer"/>
                </div>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-400">Shadow Blur: {style.shadowBlur}px</label>
                <input type="range" min="0" max="50" value={style.shadowBlur} onChange={e => onUpdate({ shadowBlur: parseInt(e.target.value) })} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-400">Shadow Color</label>
                <input type="color" value={style.shadowColor} onChange={e => onUpdate({ shadowColor: e.target.value })} className="mt-1 w-full h-10 p-1 bg-gray-900 border border-gray-600 rounded-md cursor-pointer"/>
            </div>
        </div>
    );
};

const AnimationEditor: React.FC<{ animation: Animation, onUpdate: (animation: Partial<Animation>) => void }> = ({ animation, onUpdate }) => {
    const animTypes: { value: AnimationType, label: string }[] = [
        { value: 'fadeIn', label: 'Fade In' },
        { value: 'slideUp', label: 'Slide Up' },
        { value: 'typewriter', label: 'Typewriter' },
        { value: 'zoomIn', label: 'Zoom In' },
        { value: 'bounceIn', label: 'Bounce In' }
    ];
    return (
        <div className="p-4 space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-400">Animation Type</label>
                <select value={animation.type} onChange={e => onUpdate({ type: e.target.value as AnimationType })} className="mt-1 block w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500">
                    {animTypes.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                </select>
            </div>
             <div>
                <label className="block text-sm font-medium text-gray-400">Duration: {animation.duration}ms</label>
                <input type="range" min="100" max="3000" step="50" value={animation.duration} onChange={e => onUpdate({ duration: parseInt(e.target.value) })} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500" />
            </div>
        </div>
    );
};

