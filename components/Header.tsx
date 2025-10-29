
import React from 'react';
import { FilmIcon } from './icons';

export const Header: React.FC = () => {
    return (
        <header className="bg-gray-800/50 backdrop-blur-sm shadow-lg p-4 flex items-center gap-3 border-b border-gray-700">
            <FilmIcon className="w-8 h-8 text-indigo-400" />
            <h1 className="text-2xl font-bold tracking-wider bg-gradient-to-r from-purple-400 to-indigo-400 text-transparent bg-clip-text">
                Video Text Animator
            </h1>
        </header>
    );
};
