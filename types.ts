
export type AnimationType = 'fadeIn' | 'slideUp' | 'typewriter' | 'zoomIn' | 'bounceIn';

export type TextAlign = 'left' | 'center' | 'right';

export interface TextLine {
    id: string;
    text: string;
    startTime: number;
    endTime: number;
}

export interface Style {
    fontFamily: string;
    fontSize: number;
    color: string;
    textAlign: TextAlign;
    backgroundColor: string;
    strokeColor: string;
    strokeWidth: number;
    shadowColor: string;
    shadowBlur: number;
}

export interface Animation {
    type: AnimationType;
    duration: number; // in milliseconds
}
