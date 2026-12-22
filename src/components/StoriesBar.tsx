import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { CHARACTER_BY_ID } from '../data/characters';
import type { PortraitStyle, StoryItem, UserPersona } from '../types/social';
import { CharacterAvatar } from './CharacterAvatar';

interface StoriesBarProps {
  stories: StoryItem[];
  userPersona: UserPersona;
  getPortraitStyle: (charId: string) => PortraitStyle;
  onOpenStory: (storyId: string) => void;
  onOpenCreateStory: () => void;
}

export function StoriesBar({
  stories,
  userPersona,
  getPortraitStyle,
  onOpenStory,
  onOpenCreateStory,
}: StoriesBarProps) {
  const groupedAuthors = useMemo(() => {
    const map = new Map<
      string,
      { authorId: string; latest: StoryItem; hasUnseen: boolean; count: number }
    >();
    const sorted = [...stories].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    for (const st of sorted) {
      const existing = map.get(st.authorId);
      if (!existing) {
        map.set(st.authorId, {
          authorId: st.authorId,
          latest: st,
          hasUnseen: !st.seenByUser,
          count: 1,
        });
      } else {
        existing.count += 1;
        if (!st.seenByUser) existing.hasUnseen = true;
      }
    }
    return Array.from(map.values()).sort((a, b) => {
      if (a.authorId === 'user') return -1;
      if (b.authorId === 'user') return 1;
      if (a.hasUnseen !== b.hasUnseen) return a.hasUnseen ? -1 : 1;
      return new Date(b.latest.createdAt).getTime() - new Date(a.latest.createdAt).getTime();
    });
  }, [stories]);

  const userStoryGroup = groupedAuthors.find((g) => g.authorId === 'user');
  const umaGroups = groupedAuthors.filter((g) => g.authorId !== 'user');

  return (
    <div className="border-b border-[#EFF3F4] dark:border-[#2F3336] px-3 py-3 overflow-x-auto no-scrollbar">
      <div className="flex items-start gap-3.5 min-w-max">
        {/* + Your Story */}
        <div className="flex flex-col items-center gap-1.5 w-[64px] shrink-0">
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                userStoryGroup ? onOpenStory(userStoryGroup.latest.id) : onOpenCreateStory()
              }
              className={`p-[2.5px] rounded-full transition-transform active:scale-95 ${
                userStoryGroup
                  ? 'bg-gradient-to-tr from-[#1D9BF0] via-[#8B5CF6] to-[#EC4899]'
                  : 'bg-[#CFD9DE] dark:bg-[#2F3336]'
              }`}
              aria-label={userStoryGroup ? 'View your story' : 'Post your story'}
            >
              <div className="p-[2px] rounded-full bg-white dark:bg-black">
                <CharacterAvatar userPersona={userPersona} size="md" />
              </div>
            </button>
            <button
              type="button"
              onClick={onOpenCreateStory}
              aria-label="Post a new story"
              title="Post a new story"
              className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#1D9BF0] hover:bg-[#1A8CD8] text-white ring-2 ring-white dark:ring-black flex items-center justify-center transition-colors"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.75]" />
            </button>
          </div>
          <span className="text-[11px] font-medium text-[#536471] dark:text-[#8B98A5] truncate w-full text-center">
            Your Story
          </span>
        </div>

        {/* Uma Story Rings */}
        {umaGroups.map((g) => {
          const char = CHARACTER_BY_ID[g.authorId];
          if (!char) return null;
          const shortName = char.name.split(' ')[0];
          return (
            <button
              key={g.authorId}
              type="button"
              onClick={() => onOpenStory(g.latest.id)}
              className="flex flex-col items-center gap-1.5 w-[64px] shrink-0 group focus-visible:outline-none"
              aria-label={`View ${char.name}'s story`}
            >
              <div
                className={`p-[2.5px] rounded-full transition-transform group-hover:scale-105 group-active:scale-95 ${
                  g.hasUnseen
                    ? 'bg-gradient-to-tr from-[#1D9BF0] via-[#A855F7] to-[#EC4899]'
                    : 'bg-[#CFD9DE] dark:bg-[#333639]'
                }`}
              >
                <div className="p-[2px] rounded-full bg-white dark:bg-black">
                  <CharacterAvatar
                    character={char}
                    portraitStyle={getPortraitStyle(char.id)}
                    size="md"
                  />
                </div>
              </div>
              <span
                className={`text-[11px] truncate w-full text-center ${
                  g.hasUnseen
                    ? 'font-semibold text-[#0F1419] dark:text-[#E7E9EA]'
                    : 'font-medium text-[#536471] dark:text-[#71767B]'
                }`}
              >
                {shortName}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
