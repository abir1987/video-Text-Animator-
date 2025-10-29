
import React from 'react';
import { CheckCircleIcon, XIcon, DownloadIcon } from './icons';

interface ExportModalProps {
    progress: number;
    exportedUrl: string | null;
    onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ progress, exportedUrl, onClose }) => {
    const isComplete = progress >= 100 && exportedUrl;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-gray-800 rounded-lg shadow-xl p-8 w-full max-w-md m-4 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                    <XIcon className="w-6 h-6" />
                </button>

                <div className="text-center">
                    {isComplete ? (
                        <>
                            <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
                            <h2 className="text-2xl font-bold mb-2">Export Complete!</h2>
                            <p className="text-gray-400 mb-6">Your video is ready for download.</p>
                            <a
                                href={exportedUrl}
                                download="animated_video.mp4"
                                className="inline-flex items-center justify-center gap-2 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300 shadow-md hover:shadow-lg"
                            >
                                <DownloadIcon className="w-5 h-5"/>
                                Download Video
                            </a>
                        </>
                    ) : (
                        <>
                            <h2 className="text-2xl font-bold mb-4">Exporting Video...</h2>
                            <p className="text-gray-400 mb-6">Please keep this window open. This may take a few moments.</p>
                            <div className="w-full bg-gray-700 rounded-full h-4">
                                <div
                                    className="bg-indigo-600 h-4 rounded-full transition-all duration-300 ease-linear"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                            <p className="mt-4 text-xl font-semibold">{Math.round(progress)}%</p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
