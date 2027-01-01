import { withTransform } from "../../lib/imagekit";
import { MessageVideo } from "./MessageVideo";
import { MoreHorizontalIcon } from "lucide-react";

// Compress + size images for the bubble (q-auto works for images; f-auto picks WebP/AVIF).
const IMAGE_TRANSFORM = "q-auto,w-640,f-auto";

export function MessageBubble({ message, onDelete, isActionsOpen, onToggleActions, onCloseActions }) {
  const isOwnMessage = message.role === "me";
  const hasImage = Boolean(message.imageUrl);
  const hasVideo = Boolean(message.videoUrl);

  return (
    <div className={`flex w-full ${isOwnMessage ? "justify-end" : "justify-start"}`}>
      <div className="relative max-w-[min(90%,28rem)] sm:max-w-[min(75%,28rem)]">
      <div
        className={`rounded-2xl px-3 py-2 text-[15px] leading-snug sm:px-3.5 ${
          isOwnMessage
            ? "rounded-br-md bg-accent text-accent-foreground"
            : "rounded-bl-md bg-surface"
        }`}
      >
        {message.isDeleted ? <p className="italic opacity-70">This message was deleted</p> : null}
        {!message.isDeleted && hasImage ? (
          <img
            src={withTransform(message.imageUrl, IMAGE_TRANSFORM)}
            alt=""
            className="mb-1.5 max-h-40 max-w-full rounded-lg object-cover sm:max-h-52 sm:rounded-xl"
          />
        ) : null}
        {!message.isDeleted && hasVideo ? <MessageVideo src={message.videoUrl} /> : null}
        {!message.isDeleted && message.text ? (
          <p className="whitespace-pre-wrap wrap-break-word">{message.text}</p>
        ) : null}
        <p
          className={`mt-1 text-[11px] tabular-nums ${
            isOwnMessage ? "text-accent-foreground/75" : "text-muted"
          }`}
        >
          {message.time}
        </p>
      </div>
      <button type="button" aria-label="Message actions" onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); onToggleActions(); }} className={`absolute z-30 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-surface/95 text-muted shadow-lg ring-1 ring-border touch-manipulation ${isOwnMessage ? "-left-10" : "-right-10"}`}><MoreHorizontalIcon className="size-5" /></button>
      {isActionsOpen ? <div className={`absolute z-40 top-1/2 min-w-40 -translate-y-1/2 rounded-lg border border-border bg-surface p-1 text-xs shadow-xl ${isOwnMessage ? "right-[calc(100%+0.5rem)]" : "left-[calc(100%+0.5rem)]"}`}>
        <button type="button" className="block w-full rounded px-2 py-1.5 text-left hover:bg-black/10" onClick={() => { onDelete(message.id, "me"); onCloseActions(); }}>Delete for me</button>
        {message.canDeleteForEveryone && !message.isDeleted ? <button type="button" className="block w-full rounded px-2 py-1.5 text-left text-danger hover:bg-black/10" onClick={() => { onDelete(message.id, "everyone"); onCloseActions(); }}>Delete for everyone</button> : null}
      </div> : null}
      </div>
    </div>
  );
}
