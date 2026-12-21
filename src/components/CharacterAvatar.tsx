import { useEffect, useState } from 'react';
import { GAMETORA_META } from '../data/gametoraMeta';
import type {
  NpcAuthor,
  PortraitStyle,
  UmamusumeCharacter,
  UserPersona,
} from '../types/social';
import { getCharacterPortraitUrl } from '../utils/format';

interface CharacterAvatarProps {
  character?: UmamusumeCharacter;
  userPersona?: UserPersona;
  npcAuthor?: NpcAuthor;
  portraitStyle?: PortraitStyle;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CharacterAvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-24 h-24 text-2xl',
};

export function CharacterAvatar({
  character,
  userPersona,
  npcAuthor,
  portraitStyle = 'racing',
  size = 'md',
  className = '',
}: CharacterAvatarProps) {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback-icon' | 'svg'>('primary');
  const [userImgFailed, setUserImgFailed] = useState(false);
  const sizeCls = SIZE_CLASSES[size];

  useEffect(() => {
    setImgStage('primary');
  }, [character?.id, portraitStyle]);

  useEffect(() => {
    setUserImgFailed(false);
  }, [userPersona?.avatarUrl]);

  // 1. Read-Only Media / Gossip / Official Account OR Random Fan NPC Avatar
  if (npcAuthor) {
    const letters =
      npcAuthor.name
        .replace(/[^A-Za-z0-9 ]/g, '')
        .trim()
        .split(/\s+/)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || npcAuthor.handle.slice(0, 2).toUpperCase();
    const shapeCls = npcAuthor.isReadOnly ? 'rounded-xl font-extrabold tracking-tight' : 'rounded-full font-semibold';
    return (
      <div
        className={`${shapeCls} shrink-0 flex items-center justify-center text-white select-none ring-1 ring-black/10 dark:ring-white/15 ${sizeCls} ${className}`}
        style={{ backgroundColor: npcAuthor.avatarColor || '#64748B' }}
        title={`${npcAuthor.name} (@${npcAuthor.handle})${npcAuthor.isReadOnly ? ' · Broadcast' : ''}`}
      >
        {letters}
      </div>
    );
  }

  // 2. User Persona Avatar (uploaded file, pasted URL, or clean initials)
  if (!character && userPersona) {
    if (userPersona.avatarUrl && !userImgFailed) {
      return (
        <div
          className={`relative rounded-full overflow-hidden shrink-0 ring-1 ring-black/10 dark:ring-white/15 bg-slate-100 dark:bg-slate-800 ${sizeCls} ${className}`}
        >
          <img
            src={userPersona.avatarUrl}
            alt={userPersona.displayName}
            referrerPolicy="no-referrer"
            onError={() => setUserImgFailed(true)}
            className="w-full h-full object-cover"
          />
        </div>
      );
    }
    const initials = userPersona.displayName
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    return (
      <div
        className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center font-bold text-white ring-1 ring-black/10 ${sizeCls} ${className}`}
        style={{ backgroundColor: userPersona.avatarColor || '#0F1419' }}
      >
        {initials || 'TR'}
      </div>
    );
  }

  if (!character) {
    return (
      <div
        className={`rounded-full shrink-0 bg-slate-200 dark:bg-slate-700 ${sizeCls} ${className}`}
      />
    );
  }

  // 3. Official GameTora Portrait (Racing / Uniform / Casual 3D idle / Icon)
  const meta = GAMETORA_META[character.id];
  const isLarge = size === 'lg' || size === 'xl';
  const primaryUrl = getCharacterPortraitUrl(character.id, portraitStyle, isLarge);
  const src =
    imgStage === 'primary'
      ? primaryUrl
      : imgStage === 'fallback-icon'
        ? meta?.iconUrl
        : undefined;

  // Casual uses GameTora's full-body "3D idle: Profile" render — zoom onto face & upper outfit
  const isCasualCrop = portraitStyle === 'casual' && imgStage === 'primary';

  if (src && imgStage !== 'svg') {
    return (
      <div
        className={`relative rounded-full overflow-hidden shrink-0 ring-1 ring-black/10 dark:ring-white/15 bg-white dark:bg-[#16181C] select-none ${sizeCls} ${className}`}
        style={{
          backgroundColor: isCasualCrop ? '#F4F6F9' : '#FFFFFF',
        }}
        title={`${character.name} (@${character.handle})`}
      >
        <img
          src={src}
          alt={character.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgStage === 'primary' && meta?.iconUrl && src !== meta.iconUrl) {
              setImgStage('fallback-icon');
            } else {
              setImgStage('svg');
            }
          }}
          className={
            isCasualCrop
              ? 'w-full h-full object-contain scale-[2.65] origin-[50%_14%] translate-y-[4%] block'
              : 'w-full h-full object-cover object-top block'
          }
        />
      </div>
    );
  }

  return (
    <div
      className={`rounded-full shrink-0 flex items-center justify-center font-bold text-white ring-1 ring-black/10 select-none ${sizeCls} ${className}`}
      style={{ backgroundColor: meta?.colorMain || character.primaryColor }}
      title={`${character.name} (@${character.handle})`}
    >
      {character.initials}
    </div>
  );
}
