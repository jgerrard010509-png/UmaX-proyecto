import { useState } from 'react';
import {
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
import type { PortraitStyle, PostItem, UserPersona } from '../types/social';
import { formatCompactCount, formatRelativeTime } from '../utils/format';
import { CharacterAvatar } from './CharacterAvatar';
import type { LightboxImageData } from './ImageViewerModal';

interface PostCardProps {
  post: PostItem;
  userPersona: UserPersona;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onLikePost: (postId: string) => void;
  onRepost: (postId: string) => void;
  onBookmark: (postId: string) => void;
  onLikeReply: (postId: string, replyId: string) => void;
  onSelectCharacter: (charId: string) => void;
  onSelectTag: (tag: string) => void;
  onSubmitReply: (postId: string, content: string) => Promise<void>;
  onExpandReplies?: (postId: string) => Promise<void>;
  onStartQuote: (post: PostItem) => void;
  onOpenImage?: (img: LightboxImageData) => void;
  onOpenPost?: (postId: string) => void;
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
          onClick={(e) => {
            e.stopPropagation();
            onSelectTag(tok);
          }}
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
            onClick={(e) => {
              e.stopPropagation();
              onSelectCharacter(target.id);
            }}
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

export function PostCard({
  post,
  userPersona,
  getPortraitStyle,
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
  onOpenPost,
  isReplying = false,
  isExpandingReplies = false,
}: PostCardProps) {
  // Always keep replies hidden until the user enters the comment section!
  const [expanded, setExpanded] = useState(false);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [imgError, setImgError] = useState(false);
  const [isPortraitImg, setIsPortraitImg] = useState(false);
  const displayedReplyCount = Math.max(post.replies.length, post.totalReplies || 0);

  const toggleComments = () => {
    if (onOpenPost) {
      onOpenPost(post.id);
      return;
    }
    const next = !expanded;
    setExpanded(next);
    if (next) {
      setShowReplyBox(true);
      if (onExpandReplies && post.replies.length < 16 && !isExpandingReplies) {
        onExpandReplies(post.id);
      }
    }
  };

  const isUserPost = post.authorId === 'user';
  const isNpcPost = post.authorId === 'npc';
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

  const handleReplySend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed || isReplying) return;
    setReplyText('');
    setExpanded(true);
    await onSubmitReply(post.id, trimmed);
  };

  return (
    <article
      onClick={() => onOpenPost?.(post.id)}
      className={`animate-post-reveal px-4 py-3 border-b border-[#EFF3F4] dark:border-[#2F3336] hover:bg-[#F7F9F9] dark:hover:bg-[#080808] transition-colors ${
        onOpenPost ? 'cursor-pointer' : ''
      }`}
    >
      <div className="flex gap-3">
        {/* Left Avatar + subtle reply thread rail */}
        <div className="flex flex-col items-center shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (author) onSelectCharacter(author.id);
            }}
            className={`rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0] ${
              author ? 'hover:opacity-90 transition-opacity' : 'cursor-default'
            }`}
            aria-label={`View ${displayName}`}
          >
            <CharacterAvatar
              character={author}
              npcAuthor={isNpcPost ? post.npcAuthor : undefined}
              userPersona={isUserPost ? userPersona : undefined}
              portraitStyle={author ? getPortraitStyle(author.id) : 'racing'}
              size="md"
            />
          </button>
          {expanded && post.replies.length > 0 && (
            <div className="w-[2px] flex-1 bg-[#CFD9DE] dark:bg-[#333639] mt-1.5 rounded-full min-h-[16px]" />
          )}
        </div>

        {/* Main Post Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 flex-wrap text-[15px] leading-5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (author) onSelectCharacter(author.id);
              }}
              className={`font-bold text-[#0F1419] dark:text-[#E7E9EA] truncate max-w-[200px] sm:max-w-none ${
                author ? 'hover:underline' : 'cursor-default'
              }`}
            >
              {displayName}
            </button>
            {author?.verified && (
              <BadgeCheck className="w-[17px] h-[17px] text-[#1D9BF0] shrink-0" />
            )}
            <span className="text-[#536471] dark:text-[#71767B] text-[14px] truncate max-w-[140px] sm:max-w-none">
              @{handle}
            </span>
            <span className="text-[#536471] dark:text-[#71767B] text-[14px]" aria-hidden="true">
              ·
            </span>
            <time className="text-[#536471] dark:text-[#71767B] text-[14px] whitespace-nowrap">
              {formatRelativeTime(post.createdAt)}
            </time>
            {post.eventTitle && (
              <>
                <span className="text-[#536471] dark:text-[#71767B] text-[13px]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[13px] text-[#536471] dark:text-[#71767B] truncate">
                  {post.eventTitle}
                </span>
              </>
            )}
          </div>

          <p className="mt-0.5 text-[15px] leading-[1.4] text-[#0F1419] dark:text-[#E7E9EA] whitespace-pre-wrap break-words max-w-[65ch]">
            {renderRichText(post.content, onSelectTag, onSelectCharacter)}
          </p>

          {post.imageUrl && !imgError && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenImage?.({
                  url: post.imageUrl!,
                  authorName: displayName,
                  authorHandle: handle,
                  caption: post.content,
                  credit: post.imageCredit,
                  sourceUrl: post.imageSourceUrl,
                });
              }}
              className={`mt-2.5 rounded-2xl overflow-hidden border border-[#CFD9DE] dark:border-[#2F3336] bg-[#F7F9F9] dark:bg-[#0B0D10] block cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D9BF0] group relative ${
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
                    ? 'max-h-[520px] max-w-full w-auto object-contain block'
                    : 'w-full max-h-[420px] object-cover object-center block'
                }
              />
            </button>
          )}

          {post.quotedPost && (
            <div className="mt-2.5 p-3 rounded-2xl border border-[#CFD9DE] dark:border-[#2F3336]">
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

          {/* Action Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-2 flex items-center justify-between max-w-[440px] text-[#536471] dark:text-[#71767B]"
          >
            <button
              type="button"
              onClick={toggleComments}
              className="flex items-center gap-1 text-[13px] tabular-nums py-1.5 px-2 -ml-2 rounded-full hover:bg-[#1D9BF0]/10 hover:text-[#1D9BF0] transition-colors"
              aria-label="Open comments"
            >
              <MessageCircle className="w-[17px] h-[17px]" />
              <span>{formatCompactCount(displayedReplyCount)}</span>
            </button>

            <button
              type="button"
              onClick={() => onRepost(post.id)}
              className={`flex items-center gap-1 text-[13px] tabular-nums py-1.5 px-2 rounded-full transition-colors ${
                post.repostedByUser
                  ? 'text-[#00BA7C]'
                  : 'hover:bg-[#00BA7C]/10 hover:text-[#00BA7C]'
              }`}
              aria-label="Repost"
            >
              <Repeat2 className="w-[18px] h-[18px]" />
              <span>{formatCompactCount(post.reposts)}</span>
            </button>

            <button
              type="button"
              onClick={() => onLikePost(post.id)}
              className={`flex items-center gap-1 text-[13px] tabular-nums py-1.5 px-2 rounded-full transition-colors ${
                post.likedByUser
                  ? 'text-[#F91880]'
                  : 'hover:bg-[#F91880]/10 hover:text-[#F91880]'
              }`}
              aria-label="Like"
            >
              <Heart
                className="w-[17px] h-[17px]"
                fill={post.likedByUser ? 'currentColor' : 'none'}
              />
              <span>{formatCompactCount(post.likes)}</span>
            </button>

            <button
              type="button"
              onClick={() => onStartQuote(post)}
              className="flex items-center gap-1 text-[13px] py-1.5 px-2 rounded-full hover:bg-[#1D9BF0]/10 hover:text-[#1D9BF0] transition-colors"
              title="Quote post"
              aria-label="Quote post"
            >
              <Quote className="w-[16px] h-[16px]" />
            </button>

            <button
              type="button"
              onClick={() => onBookmark(post.id)}
              className={`flex items-center gap-1 text-[13px] py-1.5 px-2 rounded-full transition-colors ${
                post.bookmarkedByUser
                  ? 'text-[#1D9BF0]'
                  : 'hover:bg-[#1D9BF0]/10 hover:text-[#1D9BF0]'
              }`}
              aria-label="Bookmark"
            >
              <Bookmark
                className="w-[16px] h-[16px]"
                fill={post.bookmarkedByUser ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          {(displayedReplyCount > 0 || post.replies.length > 0) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleComments();
              }}
              className="mt-1 text-[13px] text-[#1D9BF0] hover:underline py-0.5"
            >
              {expanded
                ? 'Hide comments'
                : `View ${formatCompactCount(displayedReplyCount)} ${displayedReplyCount === 1 ? 'comment' : 'comments'}`}
            </button>
          )}

          {/* Replies Thread */}
          {expanded && (
            <div className="mt-2 space-y-2.5">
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
                  <div key={reply.id} className="flex gap-2.5 animate-post-reveal">
                    <button
                      type="button"
                      onClick={() => rChar && onSelectCharacter(rChar.id)}
                      className={`shrink-0 self-start rounded-full ${
                        rChar ? '' : 'cursor-default'
                      }`}
                    >
                      <CharacterAvatar
                        character={rChar}
                        npcAuthor={isNpcReply ? reply.npcAuthor : undefined}
                        userPersona={isUserReply ? userPersona : undefined}
                        portraitStyle={rChar ? getPortraitStyle(rChar.id) : 'racing'}
                        size="xs"
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1 text-[13px] flex-wrap leading-tight">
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
                        <span className="text-[#536471] dark:text-[#71767B]">@{rHandle}</span>
                        <span className="text-[#536471] dark:text-[#71767B]" aria-hidden="true">·</span>
                        <span className="text-[#536471] dark:text-[#71767B] text-[12px]">
                          {formatRelativeTime(reply.createdAt)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[14px] text-[#0F1419] dark:text-[#E7E9EA] leading-snug">
                        {renderRichText(reply.content, onSelectTag, onSelectCharacter)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onLikeReply(post.id, reply.id)}
                        className={`mt-1 flex items-center gap-1 text-[12px] tabular-nums transition-colors ${
                          reply.likedByUser
                            ? 'text-[#F91880]'
                            : 'text-[#536471] dark:text-[#71767B] hover:text-[#F91880]'
                        }`}
                      >
                        <Heart
                          className="w-3.5 h-3.5"
                          fill={reply.likedByUser ? 'currentColor' : 'none'}
                        />
                        <span>{formatCompactCount(reply.likes)}</span>
                      </button>
                    </div>
                  </div>
                );
              })}

              {isExpandingReplies && (
                <div className="flex items-center gap-2 text-[12px] text-[#1D9BF0] py-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Loading more comments...</span>
                </div>
              )}

              {onExpandReplies && !isExpandingReplies && post.replies.length >= 16 && (
                <button
                  type="button"
                  onClick={() => onExpandReplies(post.id)}
                  className="text-[12px] font-semibold text-[#1D9BF0] hover:underline pt-1"
                >
                  Load more comments
                </button>
              )}
            </div>
          )}

          {/* Inline Reply Input */}
          {showReplyBox && (
            <form onSubmit={handleReplySend} className="mt-3 flex items-center gap-2">
              <CharacterAvatar userPersona={userPersona} size="xs" />
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to @${handle}`}
                className="flex-1 min-w-0 bg-[#EFF3F4] dark:bg-[#202327] text-[#0F1419] dark:text-[#E7E9EA] placeholder:text-[#536471] dark:placeholder:text-[#71767B] rounded-full px-3.5 py-2 text-[14px] focus:outline-none focus:ring-2 focus:ring-[#1D9BF0]"
                autoFocus
              />
              <button
                type="submit"
                disabled={!replyText.trim() || isReplying}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#0F1419] dark:bg-[#EFF3F4] text-white dark:text-[#0F1419] text-[13px] font-bold disabled:opacity-40 transition-opacity whitespace-nowrap"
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
        </div>
      </div>
    </article>
  );
}
