import React from 'react';
import { handleImageError } from '../utils/format';

interface CardProps {
  backgroundImage: string;
  title?: string;
  description?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ backgroundImage, title, description, onClick, children }) => {
  return (
    <div
      onClick={onClick}
      className={`group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-xl h-56 w-full bg-orange-100 transition-all duration-300 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <img
        src={backgroundImage}
        alt={title || 'Category'}
        onError={handleImageError}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/35 to-transparent flex flex-col justify-end p-5 text-white">
        {title && <h3 className="text-xl font-bold font-serif mb-1">{title}</h3>}
        {description && <p className="text-xs text-slate-200 line-clamp-2">{description}</p>}
        {children}
      </div>
    </div>
  );
};

export default Card;
