import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Heart,
  Loader2,
  MessageCircle,
  Quote,
  Repeat2,
  Send,
} from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import { getMediaBadgeMeta } from '../data/mediaAccounts';
import type { PortraitStyle, PostItem, UserPersona } from '../types/social';
import { formatCompactCount } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';
import type { LightboxImageData } from './ImageViewerModal';

interface PostDetailViewProps {
  post: PostItem;
  userPersona: UserPersona;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onBack: () => void;
  onLikePost: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onLikeReply: (postId: string, replyId: string) => void;
  onSelectCharacter: (charId: string) => void;
  onSelectTag: (tag: string) => void;
  onSubmitReply: (postId: string, content: string) => Promise<void>;
  onExpandReplies: (postId: string) => Promise<void>;
  onStartQuote: (post: PostItem) => void;
  onOpenImage?: (img: LightboxImageData) => void;
  isReplying?: boolean;
  isExpandingReplies?: boolean;
}

function renderRichText(
  text: string,
  onSelectTag: (tag: string) => void,
  onSelectCharacter: (charId: string) => void
) {
  const tokens = text.split(/(#[A-Za-z0-9_]+|@[A-Za-z0-9_]+)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith('#') && tok.length > 1) {
      return (
        <button
          key={i}
          type="button"
          onClick={() => onSelectTag(tok)}
          className="text-[#1D9BF0] hover:underline"
        >
          {tok}
        </button>
      );
    }
    if (tok.startsWith('@') && tok.length > 1) {
      const handle = tok.slice(1).toLowerCase();
      const target = Object.values(CHARACTER_BY_ID).find(
        (c) => c.handle.toLowerCase() === handle
      );
      if (target) {
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelectCharacter(target.id)}
            className="text-[#1D9BF0] hover:underline"
          >
            {tok}
          </button>
        );
      }
      return (
        <span key={i} className="text-[#1D9BF0]">
          {tok}
        </span>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}


export function PostDetailView({
  post,
  userPersona,
  getPortraitStyle,
  onBack,
  onLikePost,
  onRepost,
  onBookmark,
  onLikeReply,
  onSelectCharacter,
  onSelectTag,
  onSubmitReply,
  onExpandReplies,
  onStartQuote,
  onOpenImage,
  isReplying = false,
  isExpandingReplies = false,
}: PostDetailViewProps) {
  const [replyText, setReplyText] = useState('');
  const [imgError, setImgError] = useState(false);
  const [isPortraitImg, setIsPortraitImg] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setImgError(false);
    setIsPortraitImg(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [post.id]);

  const isUserPost = post.authorId === 'user';
  const isNpcPost = post.authorId === 'npc';
  const isMediaPost = Boolean(isNpcPost && post.npcAuthor?.isReadOnly);
  const mediaBadge = isMediaPost ? getMediaBadgeMeta(post.npcAuthor?.mediaCategory) : null;
  const author = !isUserPost && !isNpcPost ? CHARACTER_BY_ID[post.authorId] : undefined;
  const displayName = isUserPost
    ? userPersona.displayName
    : isNpcPost
      ? post.npcAuthor?.name ?? 'Fan'
      : author?.name ?? 'Unknown';
  const handle = isUserPost
    ? userPersona.handle
    : isNpcPost
      ? post.npcAuthor?.handle ?? 'tracen_fan'
      : author?.handle ?? 'unknown';

  const quotedIsUser = post.quotedPost?.authorId === 'user';
  const quotedIsNpc = post.quotedPost?.authorId === 'npc';
  const quotedAuthor =
    post.quotedPost && !quotedIsUser && !quotedIsNpc
      ? CHARACTER_BY_ID[post.quotedPost.authorId]
      : undefined;

  const estimatedViews =
    post.views ?? Math.max(120, Math.round(post.likes * 3.1 + post.reposts * 9.5 + post.replies.length * 42));
  const displayedReplyCount = Math.max(post.replies.length, post.totalReplies || 0);

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || isReplying) return;
    setReplyText('');
    await onSubmitReply(post.id, trimmed);
  };

  const prefillMention = (targetHandle: string) => {
    setReplyText((prev) => {
      const prefix = `@${targetHandle} `;
      return prev.startsWith(prefix) ? prev : `${prefix}${prev}`;
    });
    inputRef.current?.focus();
  };

  return (
    <div className="pb-20 lg:pb-12 flex flex-col">
      {/* Sticky Sub-Header */}
      <div className="sticky top-[53px] z-20 px-4 py-2.5 bg-white/90 dark:bg-black/85 backdrop-blur-md border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-4">
        <button
          type="button"
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-[#0F1419]/[0.06] dark:hover:bg-[#E7E9EA]/[0.1] text-[#0F1419] dark:text-[#E7E9EA] transition-colors"
          aria-label="Back to feed"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h2 className="text-[17px] font-bold text-[#0F1419] dark:text-[#E7E9EA] leading-tight">
            Post
          </h2>
          {displayedReplyCount > 0 && (
            <p className="text-[12px] text-[#536471] dark:text-[#71767B]">
              {formatCompactCount(displayedReplyCount)} replies
            </p>
          )}
        </div>
      </div>

      {/* Main Post Body */}
      <article className="px-4 pt-4 pb-3 border-b border-[#EFF3F4] dark:border-[#2F3336]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => author && onSelectCharacter(author.id)}
            className={author ? 'hover:opacity-90 transition-opacity' : 'cursor-default'}
          >
            <CharacterAvatar
              character={author}
              npcAuthor={isNpcPost ? post.npcAuthor : undefined}
              userPersona={isUserPost ? userPersona : undefined}
              portraitStyle={author ? getPortraitStyle(author.id) : 'racing'}
              size="md"
            />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => author && onSelectCharacter(author.id)}
                className={`font-bold text-[15px] text-[#0F1419] dark:text-[#E7E9EA] truncate ${
                  author ? 'hover:underline' : 'cursor-default'
                }`}
              >
                {displayName}
              </button>
              {(author?.verified || isMediaPost) && (
                <BadgeCheck className="w-[17px] h-[17px] text-[#1D9BF0] shrink-0" />
              )}
              {mediaBadge && (
                <span
                  className={`ml-0.5 px-1.5 py-0.5 rounded text-[11px] font-bold border leading-none ${mediaBadge.className}`}
                >
                  {mediaBadge.label}
                </span>
              )}
            </div>
            <div className="text-[14px] text-[#536471] dark:text-[#71767B] truncate">
              @{handle}
            </div>
          </div>
          {post.eventTitle && (
            <span className="shrink-0 text-[12px] text-[#1D9BF0] bg-[#1D9BF0]/10 px-2.5 py-1 rounded-full font-semibold max-w-[160px] truncate">
              {post.eventTitle}
            </span>
          )}
        </div>

        <p className="mt-3 text-[17px] leading-[1.45] text-[#0F1419] dark:text-[#E7E9EA] whitespace-pre-wrap break-words">
          {renderRichText(post.content, onSelectTag, onSelectCharacter)}
        </p>

        {post.imageUrl && !imgError && (
          <button
            type="button"
            onClick={() =>
              onOpenImage?.({
                url: post.imageUrl!,
                authorName: displayName,
                authorHandle: handle,
                caption: post.content,
                credit: post.imageCredit,
                sourceUrl: post.imageSourceUrl,
              })
            }
            className={`mt-3 rounded-2xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0B0D10] block cursor-zoom-in ${
              isPortraitImg ? 'w-fit max-w-full' : 'w-full'
            }`}
            aria-label={`View full image shared by ${displayName}`}
          >
            <img
              src={post.imageUrl}
              alt={post.eventTitle || `Shared by ${displayName}`}
              referrerPolicy="no-referrer"
              onLoad={(e) => {
                const el = e.currentTarget;
                if (el.naturalWidth > 0 && el.naturalHeight > el.naturalWidth) {
                  setIsPortraitImg(true);
                }
              }}
              onError={() => setImgError(true)}
              className={
                isPortraitImg
                  ? 'max-h-[580px] max-w-full w-auto object-contain block'
                  : 'w-full max-h-[480px] object-cover object-center block'
              }
            />
          </button>
        )}

        {post.quotedPost && (
          <div className="mt-3 p-3 rounded-2xl border border-[#CFD9DE] dark:border-[#2F3336]">
            <div className="flex items-center gap-1.5 text-[13px]">
              <CharacterAvatar
                character={quotedAuthor}
                npcAuthor={quotedIsNpc ? post.quotedPost.npcAuthor : undefined}
                userPersona={quotedIsUser ? userPersona : undefined}
                portraitStyle={quotedAuthor ? getPortraitStyle(quotedAuthor.id) : 'racing'}
                size="xs"
                className="w-5 h-5 text-[9px]"
              />
              <span className="font-bold text-[#0F1419] dark:text-[#E7E9EA]">
                {quotedIsUser
                  ? userPersona.displayName
                  : quotedIsNpc
                    ? post.quotedPost.npcAuthor?.name ?? 'Fan'
                    : quotedAuthor?.name ?? 'Unknown'}
              </span>
              <span className="text-[#536471] dark:text-[#71767B] truncate">
                @{quotedIsUser
                  ? userPersona.handle
                  : quotedIsNpc
                    ? post.quotedPost.npcAuthor?.handle ?? 'fan'
                    : quotedAuthor?.handle ?? 'unknown'}
              </span>
            </div>
            <p className="mt-1 text-[14px] text-[#0F1419] dark:text-[#E7E9EA] leading-snug">
              {post.quotedPost.content}
            </p>
          </div>
        )}

        {/* Day & Views */}
        <div className="mt-3.5 text-[14px] text-[#536471] dark:text-[#71767B] flex items-center gap-1.5 flex-wrap">
          <span>Day {post.dayPosted || 1}</span>
          <span aria-hidden="true">·</span>
          <span>
            <strong className="text-[#0F1419] dark:text-[#E7E9EA] tabular-nums">
              {formatCompactCount(estimatedViews)}
            </strong>{' '}
            Views
          </span>
        </div>

        {/* Status AI–style Action Row */}
        <div className="mt-3 pt-3 border-t border-[#EFF3F4] dark:border-[#2F3336] flex items-center justify-between gap-2 flex-wrap">
          {!isMediaPost && (
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white text-[13px] font-bold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Reply
            </button>
          )}

          <button
            type="button"
            onClick={() => onRepost(post.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-semibold tabular-nums transition-colors ${
              post.repostedByUser
                ? 'bg-[#00BA7C]/15 text-[#00BA7C]'
                : 'text-[#536471] dark:text-[#71767B] hover:bg-[#00BA7C]/10 hover:text-[#00BA7C]'
            }`}
          >
            <Repeat2 className="w-4 h-4" />
            {formatCompactCount(post.reposts)}
          </button>

          <button
            type="button"
            onClick={() => onLikePost(post.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-semibold tabular-nums transition-colors ${
              post.likedByUser
                ? 'bg-[#F91880]/15 text-[#F91880]'
                : 'text-[#536471] dark:text-[#71767B] hover:bg-[#F91880]/10 hover:text-[#F91880]'
            }`}
          >
            <Heart className="w-4 h-4" fill={post.likedByUser ? 'currentColor' : 'none'} />
            {formatCompactCount(post.likes)}
          </button>

          {!isMediaPost && (
            <button
              type="button"
              onClick={() => onStartQuote(post)}
              className="p-2 rounded-full text-[#536471] dark:text-[#71767B] hover:bg-[#1D9BF0]/10 hover:text-[#1D9BF0] transition-colors"
              title="Quote post"
              aria-label="Quote post"
            >
              <Quote className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => onBookmark(post.id)}
            className={`p-2 rounded-full transition-colors ${
              post.bookmarkedByUser
                ? 'text-[#1D9BF0] bg-[#1D9BF0]/10'
                : 'text-[#536471] dark:text-[#71767B] hover:bg-[#1D9BF0]/10 hover:text-[#1D9BF0]'
            }`}
            aria-label="Bookmark"
          >
            <Bookmark className="w-4 h-4" fill={post.bookmarkedByUser ? 'currentColor' : 'none'} />
          </button>
        </div>
      </article>

      {/* Inline Reply Composer (disabled on read-only media broadcast accounts) */}
      {isMediaPost ? (
        <div className="px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0D0F12] text-[13px] text-[#536471] dark:text-[#8B98A5]">
          Read-only broadcast · you can&apos;t reply directly to media accounts.
        </div>
      ) : (
        <form
          onSubmit={handleReplySubmit}
          className="px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] flex items-center gap-2.5 bg-white dark:bg-black"
        >
          <CharacterAvatar userPersona={userPersona} size="sm" />
          <input
            ref={inputRef}
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={`Reply to @${handle}...`}
            className="flex-1 min-w-0 px-4 py-2 rounded-full bg-[#EFF3F4] dark:bg-[#202327] text-[14px] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
          />
          <button
            type="submit"
            disabled={!replyText.trim() || isReplying}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[13px] font-bold disabled:opacity-40 whitespace-nowrap"
          >
            {isReplying ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            Reply
          </button>
        </form>
      )}
      {isReplying && (
        <div className="px-4 py-2 border-b border-[#EFF3F4] dark:border-[#2F3336] bg-[#1D9BF0]/5 flex items-center gap-2 text-[12px] text-[#1D9BF0] font-medium">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Getting reactions...</span>
        </div>
      )}

      {/* Top Replies clarity bar */}
      {post.replies.length > 0 && displayedReplyCount > post.replies.length && (
        <div className="px-4 py-2 border-b border-[#EFF3F4] dark:border-[#2F3336] bg-[#F7F9F9]/70 dark:bg-[#0D0F12] flex items-center justify-between gap-2 text-[12px] text-[#536471] dark:text-[#8B98A5]">
          <span>
            Top replies · Showing <strong className="text-[#0F1419] dark:text-[#E7E9EA] tabular-nums">{post.replies.length}</strong> of{' '}
            <strong className="text-[#0F1419] dark:text-[#E7E9EA] tabular-nums">{formatCompactCount(displayedReplyCount)}</strong>
          </span>
          {!isMediaPost && (
            <button
              type="button"
              onClick={() => onExpandReplies(post.id)}
              disabled={isExpandingReplies}
              className="inline-flex items-center gap-1 font-semibold text-[#1D9BF0] hover:underline disabled:opacity-50 whitespace-nowrap"
            >
              {isExpandingReplies && <Loader2 className="w-3 h-3 animate-spin" />}
              {isExpandingReplies ? 'Loading…' : 'Show more'}
            </button>
          )}
        </div>
      )}

      {/* Full Comment Thread */}
      <div className="divide-y divide-[#EFF3F4] dark:divide-[#2F3336]">
        {post.replies.map((reply) => {
          const isUserReply = reply.authorId === 'user';
          const isNpcReply = reply.authorId === 'npc';
          const rChar =
            !isUserReply && !isNpcReply ? CHARACTER_BY_ID[reply.authorId] : undefined;
          const rName = isUserReply
            ? userPersona.displayName
            : isNpcReply
              ? reply.npcAuthor?.name ?? 'Fan'
              : rChar?.name ?? 'Unknown';
          const rHandle = isUserReply
            ? userPersona.handle
            : isNpcReply
              ? reply.npcAuthor?.handle ?? 'tracen_fan'
              : rChar?.handle ?? 'unknown';

          return (
            <div key={reply.id} className="px-4 py-3 flex gap-3 animate-post-reveal">
              <button
                type="button"
                onClick={() => rChar && onSelectCharacter(rChar.id)}
                className={`shrink-0 self-start rounded-full ${
                  rChar ? 'hover:opacity-90' : 'cursor-default'
                }`}
              >
                <CharacterAvatar
                  character={rChar}
                  npcAuthor={isNpcReply ? reply.npcAuthor : undefined}
                  userPersona={isUserReply ? userPersona : undefined}
                  portraitStyle={rChar ? getPortraitStyle(rChar.id) : 'racing'}
                  size="sm"
                />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 flex-wrap text-[14px] leading-tight">
                  <button
                    type="button"
                    onClick={() => rChar && onSelectCharacter(rChar.id)}
                    className={`font-bold text-[#0F1419] dark:text-[#E7E9EA] ${
                      rChar ? 'hover:underline' : 'cursor-default'
                    }`}
                  >
                    {rName}
                  </button>
                  {rChar?.verified && (
                    <BadgeCheck className="w-3.5 h-3.5 text-[#1D9BF0] shrink-0" />
                  )}
                  <span className="text-[#536471] dark:text-[#71767B] text-[13px]">
                    @{rHandle}
                  </span>
                </div>
                <p className="mt-1 text-[15px] text-[#0F1419] dark:text-[#E7E9EA] leading-snug whitespace-pre-wrap break-words">
                  {renderRichText(reply.content, onSelectTag, onSelectCharacter)}
                </p>
                <div className="mt-2 flex items-center gap-4 text-[13px] text-[#536471] dark:text-[#71767B]">
                  <button
                    type="button"
                    onClick={() => onLikeReply(post.id, reply.id)}
                    className={`inline-flex items-center gap-1 tabular-nums transition-colors ${
                      reply.likedByUser
                        ? 'text-[#F91880]'
                        : 'hover:text-[#F91880]'
                    }`}
                  >
                    <Heart
                      className="w-4 h-4"
                      fill={reply.likedByUser ? 'currentColor' : 'none'}
                    />
                    <span>{formatCompactCount(reply.likes)}</span>
                  </button>
                  {!isMediaPost && (
                    <button
                      type="button"
                      onClick={() => prefillMention(rHandle)}
                      className="hover:text-[#1D9BF0] font-medium transition-colors"
                    >
                      Reply
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {post.replies.length === 0 && (
          <div className="px-4 py-8 text-center text-[14px] text-[#536471] dark:text-[#71767B]">
            No replies yet. Be the first to comment!
          </div>
        )}
      </div>
    </div>
  );
}
