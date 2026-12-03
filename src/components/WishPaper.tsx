import { STYLES } from "../constants/wishesConfig";
import { safeImg, safeStyle, type Wish } from "../utils/wishes";
import { WishAvatar } from "./WishAvatar";

interface WishPaperProps {
  wish: Wish;
  id?: string;
}

export function WishPaper({ wish, id }: WishPaperProps) {
  const styleId = safeStyle(wish.CardStyle);
  const styleMeta = STYLES.find((s) => s.id === styleId);

  return (
    <div id={id} className={`paper c-${styleId}`}>
      <div className="mb-3.5 flex items-center gap-3">
        <WishAvatar src={safeImg(wish.Avatar)} name={wish.Name} />
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold leading-snug">{wish.Name || "فاعل خير"}</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs opacity-75">
            <span>{wish.MessageType || "رسالة عامة"}</span>
            {styleMeta ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{styleMeta.name}</span>
              </>
            ) : null}
          </div>
        </div>
      </div>
      <p className="paper-message text-[0.98rem]">{wish.Message || "كل سنة وانت طيب!"}</p>
    </div>
  );
}
