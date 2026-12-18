import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Bookmark, Cpu, Layers, Lightbulb, Package, Palette, Briefcase, GraduationCap, Users, FlaskConical } from 'lucide-react';
import { Innovation, InnovationCategory } from '../../types';
import { SafeImage } from '../ui/SafeImage';

interface InnovationCardProps {
  innovation: Innovation;
  saved: boolean;
  onToggleSave: (id: string) => void;
  onViewDetails?: (innovation: Innovation) => void;
  showImage?: boolean;
  linkToDetailPage?: boolean;
  showStatusMeta?: boolean;
}

const categoryIcons: Record<InnovationCategory, React.ComponentType<{ className?: string }>> = {
  'AI and Machine Learning': Cpu,
  'Software and Applications': Layers,
  'Hardware Inventions': Lightbulb,
  'Research': FlaskConical,
  'Physical Products': Package,
  'Social Innovation': Users,
  'Creative Designs': Palette,
  'Business Concepts': Briefcase,
  'Student Projects': GraduationCap,
};

export function InnovationCard({
  innovation,
  saved,
  onToggleSave,
  onViewDetails,
  showImage = true,
  linkToDetailPage = true,
  showStatusMeta = false,
}: InnovationCardProps) {
  const CatIcon = categoryIcons[innovation.category] ?? Layers;

  return (
    <article className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col h-full transition-colors hover:border-[#102A43]/35">
      {showImage && (
        innovation.imageUrl ? (
          linkToDetailPage ? (
            <Link to={`/innovation/${innovation.id}`} className="block">
              <SafeImage
                src={innovation.imageUrl}
                alt={innovation.title}
                title={innovation.title}
                aspectClass="aspect-[4/3]"
              />
            </Link>
          ) : (
            <SafeImage
              src={innovation.imageUrl}
              alt={innovation.title}
              title={innovation.title}
              aspectClass="aspect-[4/3]"
            />
          )
        ) : (
          <Link
            to={`/innovation/${innovation.id}`}
            onClick={(e) => {
              if (!linkToDetailPage && onViewDetails) {
                e.preventDefault();
                onViewDetails(innovation);
              }
            }}
            className="aspect-[4/3] w-full bg-[#102A43] p-5 flex flex-col justify-between text-white hover:bg-[#0B1F33] transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-white/65">
              <span className="truncate">{innovation.category}</span>
              <CatIcon className="h-4 w-4 text-[#20B486] shrink-0" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono text-[11px] text-[#EAB308] tabular-nums">
                {innovation.stage} · {innovation.timestampRef}
              </p>
              <p className="mt-1.5 text-sm font-medium text-white/90 line-clamp-2 leading-snug">
                {innovation.technologies.slice(0, 3).join(' · ')}
              </p>
            </div>
          </Link>
        )
      )}

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-3 text-xs text-[#64748B]">
          <span className="truncate">
            {innovation.category} · {innovation.stage}
          </span>
          <button
            type="button"
            onClick={() => onToggleSave(innovation.id)}
            aria-label={saved ? `Remove ${innovation.title} from favourites` : `Save ${innovation.title} to favourites`}
            aria-pressed={saved}
            className={`p-1 rounded transition-colors cursor-pointer shrink-0 ${
              saved ? 'text-[#15966B]' : 'text-[#64748B] hover:text-[#102A43]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? 'fill-[#15966B]' : ''}`} />
          </button>
        </div>

        <h3 className="mt-2.5 text-[17px] font-semibold text-[#102A43] leading-snug">
          {linkToDetailPage ? (
            <Link
              to={`/innovation/${innovation.id}`}
              className="hover:text-[#15966B] transition-colors"
            >
              {innovation.title}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onViewDetails?.(innovation)}
              className="text-left hover:text-[#15966B] transition-colors cursor-pointer"
            >
              {innovation.title}
            </button>
          )}
        </h3>

        <p className="mt-2 text-sm text-[#64748B] leading-relaxed flex-1 line-clamp-3">
          {innovation.summary}
        </p>

        <p className="mt-3 text-[11px] text-[#64748B] truncate">
          {innovation.technologies.slice(0, 3).join(' · ')}
        </p>

        {showStatusMeta && (
          <p className="mt-1.5 text-[11px] font-medium text-[#15966B]">
            {innovation.publicationStatus} · {innovation.visibility}
          </p>
        )}

        <div className="mt-4 pt-3.5 border-t border-[#E2E8F0] flex items-center justify-between gap-3 text-xs">
          <div className="min-w-0">
            <Link
              to={`/creator/${innovation.authorId}`}
              className="font-medium text-[#172B3A] hover:text-[#15966B] truncate block"
            >
              {innovation.authorName}
            </Link>
            <p className="text-[#64748B] truncate">
              {innovation.institution} · {innovation.isSampleData ? 'Sample' : innovation.publicationStatus}
            </p>
          </div>
          {linkToDetailPage ? (
            <Link
              to={`/innovation/${innovation.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#102A43] hover:text-[#15966B] whitespace-nowrap shrink-0"
            >
              View details
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => onViewDetails?.(innovation)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#102A43] hover:text-[#15966B] whitespace-nowrap shrink-0 cursor-pointer"
            >
              View dossier
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
