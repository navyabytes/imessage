import { Button, TextArea } from "@heroui/react";
import { ImageIcon, LoaderIcon, SendHorizontalIcon, XIcon } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import useKeyboardSound from "../../hooks/useKeyboardSound";
import { useChatStore } from "../../store/useChatStore";
import { useSelectedConversation } from "../../hooks/useSelectedConversation";

export function ChatComposer() {
  const composerText = useChatStore((state) => state.composerText);
  const isSoundEnabled = useChatStore((state) => state.isSoundEnabled);
  const sendMediaMessage = useChatStore((state) => state.sendMediaMessage);
  const isSendingMedia = useChatStore((state) => state.isSendingMedia);
  const sendTextMessage = useChatStore((state) => state.sendTextMessage);
  const setComposerText = useChatStore((state) => state.setComposerText);
  const { activeConversationId } = useSelectedConversation();
  const { playRandomKeyStrokeSound } = useKeyboardSound();
  const mediaInputRef = useRef(null);
  const [pendingMedia, setPendingMedia] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => () => previewUrl && URL.revokeObjectURL(previewUrl), [previewUrl]);

  const playSoundIfEnabled = () => {
    if (isSoundEnabled) playRandomKeyStrokeSound();
  };

  const handleSend = async () => {
    if (pendingMedia) {
      const didSend = await sendMediaMessage({ conversationId: activeConversationId, file: pendingMedia });
      if (didSend) { setPendingMedia(null); setPreviewUrl(null); playSoundIfEnabled(); }
      return;
    }
    const didSendMessage = await sendTextMessage(activeConversationId);
    if (didSendMessage) playSoundIfEnabled();
  };

  const handlePendingMediaKeyDown = (event) => {
    if (!pendingMedia || event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation();
    handleSend();
  };

  useEffect(() => {
    if (!pendingMedia) return undefined;
    const handleWindowMediaKeyDown = (event) => {
      if (event.key !== "Enter" || event.shiftKey) return;
      const target = event.target;
      if (target instanceof HTMLTextAreaElement) return;
      if (target instanceof HTMLInputElement && target.type !== "file") return;
      event.preventDefault();
      handleSend();
    };
    window.addEventListener("keydown", handleWindowMediaKeyDown);
    return () => window.removeEventListener("keydown", handleWindowMediaKeyDown);
  }, [pendingMedia, handleSend]);

  const handleComposerTextChange = (event) => {
    setComposerText(event.target.value);
    playSoundIfEnabled();
  };

  const handleMediaPick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPendingMedia(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  return (
    <footer className="shrink-0 border-t border-border px-1.5 pb-2 pt-2 sm:px-2">
      {isSendingMedia ? (
        <div className="mx-auto mb-2 flex max-w-full items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-sm text-muted">
          <LoaderIcon
            className="size-4 shrink-0 animate-spin text-accent"
            strokeWidth={2}
            aria-hidden
          />
          <span className="truncate">Uploading media...</span>
        </div>
      ) : null}
      {pendingMedia ? (
        <div className="relative mx-auto mb-2 flex max-w-52 items-center justify-center rounded-xl border border-border bg-surface p-2">
          {pendingMedia.type.startsWith("image/") ? <img src={previewUrl} alt="Selected media preview" className="max-h-40 rounded-lg object-contain" /> : <span className="truncate p-4 text-sm">{pendingMedia.name}</span>}
          <Button variant="secondary" isIconOnly className="absolute right-1 top-1 size-7" onPress={() => { setPendingMedia(null); setPreviewUrl(null); }}><XIcon className="size-4" /></Button>
        </div>
      ) : null}
      <div className="mx-auto flex w-full max-w-full items-end gap-1.5 px-0.5 sm:gap-2 sm:px-1">
        <input
          ref={mediaInputRef}
          type="file"
          accept="image/*,video/*"
          className="sr-only"
          disabled={isSendingMedia}
          tabIndex={-1}
          aria-hidden
          onKeyDown={handlePendingMediaKeyDown}
          onChange={handleMediaPick}
        />
        <Button
          variant="ghost"
          isIconOnly
          isDisabled={isSendingMedia}
          className="size-9 shrink-0 touch-manipulation self-end text-accent"
          onKeyDown={handlePendingMediaKeyDown}
          onPress={() => mediaInputRef.current?.click()}
        >
          <ImageIcon className="size-5 sm:size-6" strokeWidth={2} />
        </Button>
        <TextArea
          fullWidth
          variant="secondary"
          placeholder="iMessage"
          rows={1}
          value={composerText}
          onChange={handleComposerTextChange}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSend();
            }
          }}
          className="flex-1 rounded-full"
        />

        <Button variant="primary" isIconOnly isDisabled={!composerText.trim() && !pendingMedia} onPress={handleSend}>
          <SendHorizontalIcon className="size-5" />
        </Button>
      </div>
    </footer>
  );
}
