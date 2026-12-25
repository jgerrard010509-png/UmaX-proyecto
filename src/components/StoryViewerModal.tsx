import { useEffect, useRef, useState } from 'react';
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  ImagePlus,
  Loader2,
  Send,
  X,
} from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import type {
  CharacterRelation,
  PortraitStyle,
  StoryItem,
  UserPersona,
} from '../types/social';
import {
  formatCompactCount,
  formatRelativeTime,
  getContextAwareThought,
  resolveCharacterFromMention,
} from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';
import { PersonaVerifiedBadge } from './VerifiedBadge';

function renderStoryMentions(text: string, onSelectCharacter: (charId: string) => void) {
  const tokens = text.split(/(@[A-Za-z0-9_]+)/g);
  return tokens.map((tok, idx) => {
    if (tok.startsWith('@') && tok.length > 1) {
      const target = resolveCharacterFromMention(tok);
      if (target) {
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectCharacter(target.id);
            }}
            className="text-sky-300 hover:underline font-semibold"
          >
            @{target.handle}
          </button>
        );
      }
    }
    return <span key={idx}>{tok}</span>;
  });
}
import type { LightboxImageData } from './ImageViewerModal';

interface StoryViewerModalProps {
  story: StoryItem;
  authorStories: StoryItem[];
  relation?: CharacterRelation;
  userPersona: UserPersona;
  isAccountCreator?: boolean;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onSelectStory: (storyId: string) => void;
  onToggleLikeStory: (storyId: string) => void;
  onToggleLikeStoryComment: (storyId: string, commentId: string) => void;
  onSubmitComment: (storyId: string, content: string, imageUrl?: string) => Promise<void>;
  onSelectCharacter: (charId: string) => void;
  onOpenImage?: (img: LightboxImageData) => void;
  onClose: () => void;
  isCommenting?: boolean;
}

const STORY_GRADIENTS: Array<[string, string, string]> = [
  ['Rose Blush', '#F472B6', '#3B1D2E'],
  ['Tracen Sky', '#38BDF8', '#0F172A'],
  ['Derby Gold', '#F59E0B', '#271A0C'],
  ['Twilight Violet', '#A855F7', '#1E1B4B'],
  ['Turf Emerald', '#10B981', '#06281E'],
  ['Crimson Ace', '#EF4444', '#2A1015'],
];

async function resizeFileToDataUrl(file: File, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = () => reject(new Error('Could not decode image'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export function StoryViewerModal({
  story,
  authorStories,
  relation,
  userPersona,
  isAccountCreator = false,
  getPortraitStyle,
  onSelectStory,
  onToggleLikeStory,
  onToggleLikeStoryComment,
  onSubmitComment,
  onSelectCharacter,
  onOpenImage,
  onClose,
  isCommenting = false,
}: StoryViewerModalProps) {
  const [showCommentsSheet, setShowCommentsSheet] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [commentImg, setCommentImg] = useState<string | undefined>(undefined);
  const [imgFailed, setImgFailed] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [story.id, story.imageUrl]);

  const showStoryImage = Boolean(story.imageUrl && !imgFailed);

  const isUserStory = story.authorId === 'user';
  const char = !isUserStory ? CHARACTER_BY_ID[story.authorId] : undefined;
  const authorName = isUserStory ? userPersona.displayName : char?.name ?? 'Trainee';
  const authorHandle = isUserStory ? userPersona.handle : char?.handle ?? 'tracen';

  const currentIdx = Math.max(
    0,
    authorStories.findIndex((s) => s.id === story.id)
  );
  const hasPrev = currentIdx > 0;
  const hasNext = currentIdx < authorStories.length - 1;

  const totalComments = Math.max(story.comments.length, story.totalComments ?? 0);
  const topComment = story.comments[0];
  const otherCommentCount = Math.max(0, totalComments - (topComment ? 1 : 0));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showCommentsSheet) setShowCommentsSheet(false);
        else onClose();
      } else if (e.key === 'ArrowRight' && hasNext && !showCommentsSheet) {
        onSelectStory(authorStories[currentIdx + 1].id);
      } else if (e.key === 'ArrowLeft' && hasPrev && !showCommentsSheet) {
        onSelectStory(authorStories[currentIdx - 1].id);
      }
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [showCommentsSheet, hasNext, hasPrev, currentIdx, authorStories, onSelectStory, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = commentText.trim();
    if ((!clean && !commentImg) || isCommenting) return;
    const textToSend = clean || '(sent a photo)';
    const imgToSend = commentImg;
    setCommentText('');
    setCommentImg(undefined);
    await onSubmitComment(story.id, textToSend, imgToSend);
  };

  const thoughtText = char
    ? getContextAwareThought(char, relation, story.thoughtText)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/92 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${authorName}'s story`}
    >
      <div
        className="relative w-full h-[100dvh] sm:w-[430px] sm:h-[88dvh] sm:max-h-[820px] sm:rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-white/10"
        style={{
          background: `linear-gradient(180deg, ${story.gradientFrom} 0%, ${story.gradientTo} 100%)`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background Real Fanart/Image if present */}
        {showStoryImage && (
          <>
            <img
              src={story.imageUrl}
              alt={story.headline}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              onClick={() =>
                onOpenImage?.({
                  url: story.imageUrl!,
                  authorName,
                  authorHandle,
                  caption: `${story.headline} — ${story.caption}`,
                  credit: story.imageCredit,
                  sourceUrl: story.imageSourceUrl,
                })
              }
              className="absolute inset-0 w-full h-full object-cover object-center cursor-zoom-in"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-black/15 to-black/85" />
          </>
        )}

        {/* Top Progress Bars */}
        <div className="relative z-20 px-3 pt-[calc(0.75rem+env(safe-area-inset-top))] sm:pt-3 flex items-center gap-1.5">
          {authorStories.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectStory(s.id)}
              aria-label={`Story ${idx + 1}`}
              className="flex-1 h-[3px] rounded-full bg-white/30 overflow-hidden"
            >
              <div
                className={`h-full rounded-full bg-white transition-all ${
                  idx < currentIdx ? 'w-full' : idx === currentIdx ? 'w-full' : 'w-0'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Author Header */}
        <div className="relative z-20 px-3.5 pt-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              if (char) onSelectCharacter(char.id);
            }}
            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 transition-opacity"
          >
            <CharacterAvatar
              character={char}
              userPersona={isUserStory ? userPersona : undefined}
              portraitStyle={char ? getPortraitStyle(char.id) : 'racing'}
              size="sm"
              className="ring-2 ring-white/40"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-white text-[14px] font-bold leading-tight drop-shadow">
                <span className="truncate">{authorName}</span>
                {char?.verified && <BadgeCheck className="w-4 h-4 text-[#1D9BF0] shrink-0" />}
                {isUserStory && (
                  <PersonaVerifiedBadge
                    persona={userPersona}
                    isAccountCreator={isAccountCreator}
                    size="sm"
                  />
                )}
              </div>
              <div className="text-[12px] text-white/75 truncate drop-shadow">
                @{authorHandle} · {formatRelativeTime(story.createdAt)}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close story"
            className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Floating "Currently feeling" Thought Bubble */}
        {!isUserStory && thoughtText && (
          <div className="relative z-20 px-3.5 mt-2.5 flex flex-col items-start">
            <div className="ml-4 flex items-center gap-1 mb-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-black/70" />
              <span className="w-2.5 h-2.5 rounded-full bg-black/70" />
            </div>
            <div className="max-w-[88%] px-3.5 py-2 rounded-2xl bg-[#1A1D21]/85 backdrop-blur-md text-white/95 text-[12.5px] leading-snug border border-white/10 shadow-lg">
              {thoughtText}
            </div>
          </div>
        )}

        {/* Nav Arrows (desktop/tablet convenience) */}
        {hasPrev && (
          <button
            type="button"
            onClick={() => onSelectStory(authorStories[currentIdx - 1].id)}
            aria-label="Previous story"
            className="hidden sm:flex absolute left-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white items-center justify-center"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        {hasNext && (
          <button
            type="button"
            onClick={() => onSelectStory(authorStories[currentIdx + 1].id)}
            aria-label="Next story"
            className="hidden sm:flex absolute right-2 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white items-center justify-center"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}

        {/* Center Content */}
        <div
          className={`relative z-10 flex-1 flex flex-col justify-center px-6 text-center ${
            showStoryImage ? 'justify-end pb-4' : 'items-center'
          }`}
        >
          {showStoryImage ? (
            <div className="space-y-1.5 text-left">
              <h2 className="text-[20px] font-extrabold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] leading-tight">
                {renderStoryMentions(story.headline, onSelectCharacter)}
              </h2>
              {story.imageCredit && story.imageCredit !== '__TEXT_ONLY__' && (
                <div className="flex items-center gap-2 flex-wrap">
                  {story.imageSourceUrl ? (
                    <a
                      href={story.imageSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/90 bg-black/55 hover:bg-black/75 px-2.5 py-0.5 rounded-full backdrop-blur-xs transition-colors"
                    >
                      {story.imageCredit}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-[11px] text-white/80 bg-black/50 px-2 py-0.5 rounded-full">
                      {story.imageCredit}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onOpenImage?.({
                        url: story.imageUrl!,
                        authorName,
                        authorHandle,
                        caption: `${story.headline} — ${story.caption}`,
                        credit: story.imageCredit,
                        sourceUrl: story.imageSourceUrl,
                      })
                    }
                    className="text-[11px] font-semibold text-sky-300 hover:underline drop-shadow"
                  >
                    Tap to view full art
                  </button>
                </div>
              )}
            </div>
          ) : (
            <h2 className="text-[28px] sm:text-[30px] font-extrabold text-white leading-tight drop-shadow-md max-w-[92%]">
              {story.headline}
            </h2>
          )}
        </div>

        {/* Bottom Featured Comment Preview + Input Bar */}
        <div className="relative z-20 px-3.5 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4 pt-2 bg-gradient-to-t from-black/85 via-black/45 to-transparent space-y-2.5">
          {topComment && (
            <div
              onClick={() => setShowCommentsSheet(true)}
              className="w-full text-left flex items-start gap-2.5 group cursor-pointer"
            >
              {(() => {
                const rc =
                  topComment.authorId !== 'user' && topComment.authorId !== 'npc'
                    ? CHARACTER_BY_ID[topComment.authorId]
                    : undefined;
                const rName =
                  topComment.authorId === 'user'
                    ? userPersona.displayName
                    : topComment.authorId === 'npc'
                      ? topComment.npcAuthor?.name ?? 'Fan'
                      : rc?.name ?? 'Uma';
                const rHandle =
                  topComment.authorId === 'user'
                    ? userPersona.handle
                    : topComment.authorId === 'npc'
                      ? topComment.npcAuthor?.handle ?? 'fan'
                      : rc?.handle ?? 'uma';
                return (
                  <>
                    {rc ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCharacter(rc.id);
                        }}
                        className="shrink-0 mt-0.5 cursor-pointer hover:opacity-85 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0]"
                        aria-label={`View ${rName}'s profile`}
                      >
                        <CharacterAvatar
                          character={rc}
                          portraitStyle={getPortraitStyle(rc.id)}
                          size="sm"
                        />
                      </button>
                    ) : (
                      <span className="shrink-0 mt-0.5">
                        <CharacterAvatar
                          npcAuthor={topComment.authorId === 'npc' ? topComment.npcAuthor : undefined}
                          userPersona={topComment.authorId === 'user' ? userPersona : undefined}
                          portraitStyle="racing"
                          size="sm"
                        />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-bold text-white flex items-center gap-1">
                        {rc ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectCharacter(rc.id);
                            }}
                            className="inline-flex items-center gap-1 min-w-0 hover:underline cursor-pointer"
                          >
                            <span className="truncate">{rName}</span>
                            {rc.verified && (
                              <BadgeCheck className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
                            )}
                            <span className="font-normal text-white/65 truncate">@{rHandle}</span>
                          </button>
                        ) : (
                          <>
                            <span className="truncate">{rName}</span>
                            {topComment.authorId === 'user' && (
                              <PersonaVerifiedBadge
                                persona={userPersona}
                                isAccountCreator={isAccountCreator}
                                size="xs"
                              />
                            )}
                            <span className="font-normal text-white/65 truncate">@{rHandle}</span>
                          </>
                        )}
                      </div>
                      <p className="text-[13px] text-white/90 leading-snug line-clamp-2">
                        {renderStoryMentions(topComment.content, onSelectCharacter)}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowCommentsSheet(true);
                        }}
                        className="inline-block mt-1 text-[12px] font-semibold text-white/75 group-hover:text-white hover:underline"
                      >
                        {otherCommentCount > 0
                          ? `View other ${otherCommentCount} ${otherCommentCount === 1 ? 'comment' : 'comments'}`
                          : 'View comments'}
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {!topComment && (
            <button
              type="button"
              onClick={() => setShowCommentsSheet(true)}
              className="text-[12px] font-semibold text-white/75 hover:text-white"
            >
              Read caption & add the first comment
            </button>
          )}

          {commentImg && (
            <div className="relative inline-block">
              <img
                src={commentImg}
                alt="Attachment preview"
                className="h-14 w-14 object-cover rounded-xl border border-white/30"
              />
              <button
                type="button"
                onClick={() => setCommentImg(undefined)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-black text-white flex items-center justify-center border border-white/30"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  setCommentImg(await resizeFileToDataUrl(file));
                } catch {
                  // ignore bad file
                }
                e.target.value = '';
              }}
            />
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-full bg-black/45 border border-white/25 backdrop-blur-md">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="text-white/75 hover:text-white shrink-0"
                title="Attach image"
                aria-label="Attach image"
              >
                <ImagePlus className="w-4 h-4" />
              </button>
              <input
                ref={inputRef}
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment... (free)"
                className="flex-1 min-w-0 bg-transparent text-[13px] text-white placeholder:text-white/60 focus:outline-none"
              />
              {(commentText.trim() || commentImg) && (
                <button
                  type="submit"
                  disabled={isCommenting}
                  className="text-[#1D9BF0] hover:text-sky-300 disabled:opacity-40 shrink-0"
                  aria-label="Send comment"
                >
                  {isCommenting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onToggleLikeStory(story.id)}
              aria-label="Like story"
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0 ${
                story.likedByUser
                  ? 'bg-[#F91880]/25 text-[#F91880]'
                  : 'bg-black/35 text-white hover:bg-black/55'
              }`}
            >
              <Heart
                className="w-5 h-5"
                fill={story.likedByUser ? 'currentColor' : 'none'}
              />
            </button>
          </form>
        </div>

        {/* Status AI–style Comments Bottom Sheet */}
        {showCommentsSheet && (
          <div
            className="absolute inset-x-0 bottom-0 top-[26%] z-30 bg-[#14161A] rounded-t-3xl border-t border-white/15 flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pt-2.5 pb-2 flex items-center justify-center relative">
              <div className="w-10 h-1 rounded-full bg-white/25" />
              <button
                type="button"
                onClick={() => setShowCommentsSheet(false)}
                aria-label="Close comments"
                className="absolute right-3 top-2 p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pb-4 space-y-4">
              {/* Author Story Caption */}
              <div className="pb-3 border-b border-white/10 space-y-1.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!char}
                    onClick={() => char && onSelectCharacter(char.id)}
                    className={char ? 'flex items-center gap-2.5 text-left hover:opacity-85 transition-opacity' : 'flex items-center gap-2.5 text-left'}
                  >
                    <CharacterAvatar
                      character={char}
                      userPersona={isUserStory ? userPersona : undefined}
                      portraitStyle={char ? getPortraitStyle(char.id) : 'racing'}
                      size="sm"
                    />
                    <div>
                      <div className="text-[14px] font-bold text-white flex items-center gap-1">
                        <span className={char ? 'hover:underline' : ''}>{authorName}</span>
                        {char?.verified && <BadgeCheck className="w-3.5 h-3.5 text-[#1D9BF0]" />}
                        {isUserStory && (
                          <PersonaVerifiedBadge
                            persona={userPersona}
                            isAccountCreator={isAccountCreator}
                            size="xs"
                          />
                        )}
                      </div>
                      <div className="text-[12px] text-white/55 hover:underline">@{authorHandle}</div>
                    </div>
                  </button>
                </div>
                <p className="text-[14px] font-semibold text-white leading-snug">
                  {renderStoryMentions(story.caption, onSelectCharacter)}
                </p>
              </div>

              <div className="text-[14px] font-bold text-white">
                Comments ({totalComments})
              </div>

              <div className="space-y-3.5">
                {story.comments.map((cm) => {
                  const rc =
                    cm.authorId !== 'user' && cm.authorId !== 'npc'
                      ? CHARACTER_BY_ID[cm.authorId]
                      : undefined;
                  const rName =
                    cm.authorId === 'user'
                      ? userPersona.displayName
                      : cm.authorId === 'npc'
                        ? cm.npcAuthor?.name ?? 'Fan'
                        : rc?.name ?? 'Uma';
                  const rHandle =
                    cm.authorId === 'user'
                      ? userPersona.handle
                      : cm.authorId === 'npc'
                        ? cm.npcAuthor?.handle ?? 'fan'
                        : rc?.handle ?? 'uma';
                  return (
                    <div key={cm.id} className="flex items-start gap-2.5">
                      <button
                        type="button"
                        disabled={!rc}
                        onClick={() => rc && onSelectCharacter(rc.id)}
                        className={rc ? 'shrink-0 mt-0.5 hover:opacity-85 transition-opacity' : 'shrink-0 mt-0.5'}
                      >
                        <CharacterAvatar
                          character={rc}
                          npcAuthor={cm.authorId === 'npc' ? cm.npcAuthor : undefined}
                          userPersona={cm.authorId === 'user' ? userPersona : undefined}
                          portraitStyle={rc ? getPortraitStyle(rc.id) : 'racing'}
                          size="sm"
                        />
                      </button>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-bold text-white flex items-center gap-1 flex-wrap">
                          {rc ? (
                            <button
                              type="button"
                              onClick={() => onSelectCharacter(rc.id)}
                              className="inline-flex items-center gap-1 hover:underline text-left"
                            >
                              <span>{rName}</span>
                              {rc.verified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
                              )}
                              <span className="font-normal text-white/55">@{rHandle}</span>
                            </button>
                          ) : (
                            <>
                              <span>{rName}</span>
                              {cm.authorId === 'user' && (
                                <PersonaVerifiedBadge
                                  persona={userPersona}
                                  isAccountCreator={isAccountCreator}
                                  size="xs"
                                />
                              )}
                              <span className="font-normal text-white/55">@{rHandle}</span>
                            </>
                          )}
                        </div>
                        <p className="text-[13.5px] text-white/90 leading-snug mt-0.5 break-words">
                          {renderStoryMentions(cm.content, onSelectCharacter)}
                        </p>
                        {cm.imageUrl && (
                          <img
                            src={cm.imageUrl}
                            alt="Comment attachment"
                            className="mt-1.5 max-h-40 rounded-xl border border-white/15 object-cover"
                          />
                        )}
                        <div className="mt-1.5 flex items-center gap-4 text-[12px] text-white/55">
                          <button
                            type="button"
                            onClick={() => onToggleLikeStoryComment(story.id, cm.id)}
                            className={`inline-flex items-center gap-1 tabular-nums ${
                              cm.likedByUser ? 'text-[#F91880]' : 'hover:text-[#F91880]'
                            }`}
                          >
                            <Heart
                              className="w-3.5 h-3.5"
                              fill={cm.likedByUser ? 'currentColor' : 'none'}
                            />
                            {formatCompactCount(cm.likes)}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCommentText(`@${rHandle} `);
                              inputRef.current?.focus();
                            }}
                            className="hover:text-white font-medium"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {story.comments.length === 0 && (
                  <p className="text-[13px] text-white/55 text-center py-6">
                    No comments yet — be the first to reply!
                  </p>
                )}
              </div>
            </div>

            {/* Free Comment Bar inside Sheet */}
            <form
              onSubmit={handleSubmit}
              className="px-3.5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3 border-t border-white/10 bg-[#0E1013] flex items-center gap-2 shrink-0"
            >
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 shrink-0"
                title="Attach image"
                aria-label="Attach image"
              >
                <ImagePlus className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 min-w-0 px-3.5 py-2 rounded-full bg-white/10 text-[16px] sm:text-[13px] text-white placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-[#1D9BF0]"
              />
              <button
                type="submit"
                disabled={(!commentText.trim() && !commentImg) || isCommenting}
                className="w-9 h-9 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white flex items-center justify-center disabled:opacity-40 shrink-0"
                aria-label="Post story comment"
              >
                {isCommenting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

interface CreateStoryModalProps {
  onPublish: (story: {
    headline: string;
    caption: string;
    gradientFrom: string;
    gradientTo: string;
    imageUrl?: string;
  }) => void;
  onClose: () => void;
}

export function CreateStoryModal({ onPublish, onClose }: CreateStoryModalProps) {
  const [headline, setHeadline] = useState('');
  const [caption, setCaption] = useState('');
  const [gradIdx, setGradIdx] = useState(0);
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [, from, to] = STORY_GRADIENTS[gradIdx];

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[420px] rounded-3xl bg-white dark:bg-[#0E1013] border border-[#EFF3F4] dark:border-[#2F3336] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between">
          <h3 className="text-[16px] font-extrabold text-[#0F1419] dark:text-[#E7E9EA]">
            Post your Story
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-[#EFF3F4] dark:hover:bg-[#1E2024] text-[#536471]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Preview Card */}
        <div className="p-4 space-y-3">
          <div
            className="relative h-56 rounded-2xl overflow-hidden flex items-center justify-center p-5 text-center"
            style={{ background: `linear-gradient(180deg, ${from} 0%, ${to} 100%)` }}
          >
            {imageUrl && (
              <>
                <img
                  src={imageUrl}
                  alt="Story preview"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/35" />
              </>
            )}
            <p className="relative z-10 text-[22px] font-extrabold text-white drop-shadow leading-tight">
              {headline.trim() || 'Your headline goes here'}
            </p>
          </div>

          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            maxLength={70}
            placeholder="Short headline (e.g. just got a new PR!)"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFF3F4] dark:bg-[#1A1D21] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
          />
          <textarea
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={200}
            placeholder="Caption for comments (optional)"
            className="w-full px-3.5 py-2 rounded-xl bg-[#EFF3F4] dark:bg-[#1A1D21] text-[13px] text-[#0F1419] dark:text-[#E7E9EA] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0] resize-none"
          />

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              {STORY_GRADIENTS.map(([label, gFrom, gTo], i) => (
                <button
                  key={label}
                  type="button"
                  title={label}
                  onClick={() => setGradIdx(i)}
                  className={`w-6 h-6 rounded-full border-2 ${
                    gradIdx === i ? 'border-[#1D9BF0] scale-110' : 'border-transparent'
                  }`}
                  style={{ background: `linear-gradient(135deg, ${gFrom}, ${gTo})` }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    setImageUrl(await resizeFileToDataUrl(file));
                  } catch {
                    // ignore
                  }
                  e.target.value = '';
                }}
              />
              {imageUrl && (
                <button
                  type="button"
                  onClick={() => setImageUrl(undefined)}
                  className="text-[12px] font-semibold text-rose-500 hover:underline"
                >
                  Clear photo
                </button>
              )}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#CFD9DE] dark:border-[#333639] text-[12px] font-semibold text-[#0F1419] dark:text-[#E7E9EA]"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                Photo
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!headline.trim()}
            onClick={() => {
              onPublish({
                headline: headline.trim(),
                caption: caption.trim() || headline.trim(),
                gradientFrom: from,
                gradientTo: to,
                imageUrl,
              });
              onClose();
            }}
            className="w-full py-2.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[14px] font-bold disabled:opacity-40 transition-colors"
          >
            Share Story
          </button>
        </div>
      </div>
    </div>
  );
}
