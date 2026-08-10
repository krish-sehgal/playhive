interface AvatarProps {
  // key?: string;
  initials?: string;
  imgUrl?: string;
  onClick?: () => void;
}

export default function Avatar({ initials = "U", imgUrl, onClick }: AvatarProps) {
  return (
    <div 
      onClick={onClick}
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-emerald-400 text-sm font-semibold text-emerald-400 ${onClick ? 'cursor-pointer hover:bg-emerald-400/10' : ''}`}
    >
      {imgUrl ? (
        <img src={imgUrl} alt="Avatar" className="h-full w-full rounded-full object-cover" />
      ) : (
        initials
      )}
    </div>
  );
}