import { Image } from 'expo-image';
import { FileText, X } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';

import { Text } from '~/components/ui';
import { REPLAY_PRIVATE } from '~/components/ui/replayPrivacy';
import { useThemeColors } from '~/hooks/useThemeColors';
import { I18n } from '~/lib/i18n';
import { withColorAlpha } from '~/utils/color';

import { attachmentUri } from '../lib/attachmentFiles';
import { type ChatAttachment, formatFileSize } from '../lib/attachmentRules';

/** A PDF as a small card: an icon tile, its name, "PDF · 1.2 MB". */
function PdfCard({ attachment, height }: { attachment: ChatAttachment; height: number }) {
  const colors = useThemeColors();
  return (
    <View
      className="flex-row items-center gap-2.5 rounded-2xl border border-border/45 bg-card pl-2 pr-3"
      style={{ height, maxWidth: 220 }}
    >
      <View
        className="items-center justify-center rounded-xl"
        style={{
          width: height - 16,
          height: height - 16,
          backgroundColor: withColorAlpha(colors.error, 0.12),
        }}
      >
        <FileText size={18} color={colors.error} />
      </View>
      <View className="min-w-0 shrink">
        <Text variant="caption" numberOfLines={1} {...REPLAY_PRIVATE}>
          {attachment.name}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {`PDF · ${formatFileSize(attachment.size)}`}
        </Text>
      </View>
    </View>
  );
}

function Thumb({ attachment, size }: { attachment: ChatAttachment; size: number }) {
  if (attachment.kind === 'pdf') return <PdfCard attachment={attachment} height={size} />;
  return (
    <View
      className="overflow-hidden rounded-2xl border border-border/45 bg-card"
      style={{ width: size, height: size }}
      {...REPLAY_PRIVATE}
    >
      <Image
        source={{ uri: attachmentUri(attachment) }}
        style={{ width: '100%', height: '100%' }}
        contentFit="cover"
        accessibilityLabel={attachment.name}
      />
    </View>
  );
}

/**
 * The files waiting in the question box, in a row over the text: photo
 * thumbnails and PDF cards, each with a small × to take it out again.
 */
export function ComposerAttachments({
  attachments,
  onRemove,
}: {
  attachments: readonly ChatAttachment[];
  onRemove: (id: string) => void;
}) {
  const colors = useThemeColors();
  if (!attachments.length) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: 8, paddingHorizontal: 4, paddingTop: 6, paddingBottom: 4 }}
    >
      {attachments.map((attachment) => (
        <View key={attachment.id} style={{ paddingTop: 4, paddingRight: 4 }}>
          <Thumb attachment={attachment} size={64} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={I18n.t('assistant.attach_remove', { name: attachment.name })}
            onPress={() => onRemove(attachment.id)}
            hitSlop={8}
            className="absolute right-0 top-0 h-5 w-5 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.text }}
          >
            <X size={12} strokeWidth={3} color={colors.background} />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

/** The files a question was sent with, right-aligned over its bubble, as in ChatGPT. */
export function SentAttachments({ attachments }: { attachments: readonly ChatAttachment[] }) {
  if (!attachments.length) return null;
  return (
    <View className="max-w-[85%] flex-row flex-wrap justify-end gap-2 self-end">
      {attachments.map((attachment) => (
        <Thumb
          key={attachment.id}
          attachment={attachment}
          size={attachment.kind === 'pdf' ? 60 : 144}
        />
      ))}
    </View>
  );
}
