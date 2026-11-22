import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { LessonBlock, VisualKind } from '@/types/lesson';

/* ---------- Visual explainers (native views, no images) ---------- */

function Layer({ label, bg, fg = colors.ink, icon }: { label: string; bg: string; fg?: string; icon: IconName }) {
  return (
    <View style={[styles.layer, { backgroundColor: bg }]}>
      <Icon name={icon} size={18} color={fg} />
      <Txt variant="label" color={fg}>
        {label}
      </Txt>
    </View>
  );
}

function FolderRow({ name, depth, open, file }: { name: string; depth: number; open?: boolean; file?: boolean }) {
  return (
    <View style={[styles.treeRow, { marginLeft: depth * 22 }]}>
      <Icon name={file ? 'file' : 'folder'} size={18} color={file ? colors.muted : colors.orangeDeep} />
      <Txt variant={open ? 'bodyStrong' : 'body'} color={file ? colors.muted : colors.ink}>
        {name}
      </Txt>
    </View>
  );
}

function Visual({ kind }: { kind: VisualKind }) {
  switch (kind) {
    case 'os':
      return (
        <View style={{ gap: 6 }}>
          <Layer label="Apps: Browser, Files, Notes" bg={colors.lilacSoft} icon="grid" />
          <Layer label="Operating system" bg={colors.violet} fg={colors.white} icon="layers" />
          <Layer label="Hardware: screen, memory, storage" bg={colors.surfaceAlt} icon="cpu" />
        </View>
      );
    case 'desktop':
      return (
        <View style={styles.desktop}>
          <View style={styles.desktopIcons}>
            {(['folder', 'terminal', 'file'] as IconName[]).map((i) => (
              <View key={i} style={styles.desktopIcon}>
                <Icon name={i} size={18} color={colors.white} />
              </View>
            ))}
          </View>
          <View style={styles.dock}>
            {[colors.orange, colors.lavender, colors.yellow, '#9AD3B3'].map((c) => (
              <View key={c} style={[styles.dockDot, { backgroundColor: c }]} />
            ))}
          </View>
        </View>
      );
    case 'folders':
      return (
        <View style={styles.tree}>
          <FolderRow name="Home" depth={0} open />
          <FolderRow name="School" depth={1} open />
          <FolderRow name="Maths" depth={2} />
          <FolderRow name="Science" depth={2} />
          <FolderRow name="timetable.pdf" depth={2} file />
          <FolderRow name="Photos" depth={1} />
        </View>
      );
    case 'terminal':
      return (
        <View style={styles.term}>
          <Txt variant="mono" color={colors.lavender}>
            student@educloud:~$ <Txt variant="mono" color={colors.white}>pwd</Txt>
          </Txt>
          <Txt variant="mono" color="#B9B8C0">
            /home/student
          </Txt>
          <Txt variant="mono" color={colors.lavender}>
            student@educloud:~$ <Txt variant="mono" color={colors.orange}>▍</Txt>
          </Txt>
        </View>
      );
    case 'document':
      return (
        <View style={styles.doc}>
          <View style={[styles.docLine, { width: '50%', height: 10, backgroundColor: colors.ink }]} />
          <View style={[styles.docLine, { width: '90%' }]} />
          <View style={[styles.docLine, { width: '80%' }]} />
          <View style={styles.cursorRow}>
            <View style={[styles.docLine, { width: '40%', marginTop: 0 }]} />
            <View style={styles.cursor} />
          </View>
        </View>
      );
    case 'rename':
      return (
        <View style={styles.rename}>
          <View style={styles.renameChip}>
            <Icon name="file" size={16} color={colors.muted} />
            <Txt variant="small" color={colors.muted}>
              IMG_2041.jpg
            </Txt>
          </View>
          <Icon name="arrowRight" size={18} color={colors.ink} />
          <View style={[styles.renameChip, { backgroundColor: colors.greenSoft }]}>
            <Icon name="file" size={16} color={colors.green} />
            <Txt variant="small" color={colors.green} style={{ fontFamily: 'PlusJakartaSans_700Bold' }}>
              science-project.jpg
            </Txt>
          </View>
        </View>
      );
  }
}

/* ---------- Block renderer ---------- */

export function LessonBlockView({ block }: { block: LessonBlock }) {
  switch (block.type) {
    case 'text':
      return (
        <Txt variant="body" style={{ fontSize: 15.5, lineHeight: 24 }}>
          {block.body}
        </Txt>
      );
    case 'analogy':
      return (
        <View style={styles.analogy}>
          <View style={styles.analogyIcon}>
            <Icon name="sparkle" size={18} color={colors.orange} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="title" color={colors.white}>
              {block.title}
            </Txt>
            <Txt variant="body" color="#D8D7DE">
              {block.body}
            </Txt>
          </View>
        </View>
      );
    case 'steps':
      return (
        <View style={styles.steps}>
          <Txt variant="kicker" color={colors.violetDeep}>
            {block.title.toUpperCase()}
          </Txt>
          {block.items.map((item, i) => (
            <View key={item} style={styles.step}>
              <View style={styles.stepNum}>
                <Txt variant="label" color={colors.white}>
                  {i + 1}
                </Txt>
              </View>
              <Txt variant="body" style={{ flex: 1, paddingTop: 3 }}>
                {item}
              </Txt>
            </View>
          ))}
        </View>
      );
    case 'tip':
      return (
        <View style={styles.tip}>
          <Icon name="bolt" size={18} color="#B58A12" />
          <Txt variant="body" style={{ flex: 1 }}>
            {block.body}
          </Txt>
        </View>
      );
    case 'command':
      return (
        <View style={styles.command}>
          <View style={styles.commandCode}>
            <Txt variant="mono" color={colors.orange}>
              $ <Txt variant="mono" color={colors.white}>{block.command}</Txt>
            </Txt>
          </View>
          <Txt variant="small" color={colors.ink} style={{ paddingHorizontal: 4 }}>
            {block.explain}
          </Txt>
        </View>
      );
    case 'visual':
      return (
        <View style={styles.visual}>
          <Visual kind={block.visual} />
          <Txt variant="small" color={colors.muted} align="center">
            {block.caption}
          </Txt>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  layer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 48,
    borderRadius: 16,
    paddingHorizontal: 14,
  },
  desktop: {
    height: 150,
    borderRadius: radii.md,
    backgroundColor: colors.violet,
    padding: 12,
    justifyContent: 'space-between',
  },
  desktopIcons: { gap: 8 },
  desktopIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: 'rgba(30,30,34,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dock: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    padding: 7,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dockDot: { width: 22, height: 22, borderRadius: 7 },
  tree: { gap: 6, padding: 12, borderRadius: radii.md, backgroundColor: colors.white },
  treeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  term: { padding: 14, borderRadius: radii.md, backgroundColor: colors.night, gap: 2 },
  doc: { padding: 16, borderRadius: radii.md, backgroundColor: colors.white, gap: 8 },
  docLine: { height: 7, borderRadius: 4, backgroundColor: colors.hairline },
  cursorRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  cursor: { width: 2, height: 16, backgroundColor: colors.orangeDeep },
  rename: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8 },
  renameChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
  },
  analogy: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.charcoal,
  },
  analogyIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  steps: { gap: 10, padding: 16, borderRadius: radii.lg, backgroundColor: colors.lilacSoft },
  step: { flexDirection: 'row', gap: 12 },
  stepNum: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.violetDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tip: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: radii.md,
    backgroundColor: colors.yellowSoft,
  },
  command: { gap: 6 },
  commandCode: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, backgroundColor: colors.night },
  visual: { gap: 10, padding: 12, borderRadius: radii.lg, backgroundColor: colors.surface },
});

