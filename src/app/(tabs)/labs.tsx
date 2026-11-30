import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Grid } from '@/components/common/grid';
import { Icon } from '@/components/common/icon';
import { labArt } from '@/components/common/lab-art';
import { TabPage } from '@/components/common/tab-page';
import { Txt } from '@/components/common/txt';
import { PracticeCard, usePracticePaths, useSubjectPaths } from '@/components/courses/practice-paths';
import { useT } from '@/i18n/strings';
import { colors, radii } from '@/theme/tokens';

/** Challenges first, in the order a student should meet them. */
const ORDER = ['design-lab', 'rca-arena', 'dsa-quest', 'sql-quest', 'key-hunt'];

/**
 * Labs is where you do things instead of reading. Every challenge is the same big card as a
 * course, so none of them hides, and the three plain tools sit underneath.
 */
export default function LabsScreen() {
  const t = useT();
  const paths = usePracticePaths();
  const subjects = useSubjectPaths();
  const challenges = ORDER.map((id) => paths.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
  const go = (href: Href) => () => router.push(href);

  return (
    <TabPage color={colors.yellow} title={t('tabLabs')} subtitle="Run real systems. Break them. Fix them." image={labArt.laptop}>
      <Txt variant="kicker" color={colors.muted} style={styles.heading}>
        CHALLENGES
      </Txt>
      <Grid>
        {challenges.map((path) => (
          <PracticeCard key={path.id} path={path} />
        ))}
      </Grid>

      <Txt variant="kicker" color={colors.muted} style={styles.heading}>
        CORE SUBJECTS
      </Txt>
      <Grid>
        {subjects.map((path) => (
          <PracticeCard key={path.id} path={path} />
        ))}
      </Grid>

      <Txt variant="kicker" color={colors.muted} style={styles.heading}>
        TOOLS
      </Txt>
      <View style={styles.tools}>
        {tools.map((tool) => (
          <Pressable
            key={tool.label}
            accessibilityRole="button"
            accessibilityLabel={`${tool.label}. ${tool.detail}`}
            onPress={go(tool.href)}
            style={({ pressed }) => [styles.tool, { backgroundColor: tool.bubble, opacity: pressed ? 0.9 : 1 }]}>
            <View style={styles.toolIcon}>
              <Icon name={tool.icon} size={22} color={tool.tint} />
            </View>
            <Txt variant="label" numberOfLines={2} style={{ fontSize: 13, lineHeight: 17 }}>
              {tool.label}
            </Txt>
          </Pressable>
        ))}
      </View>
    </TabPage>
  );
}

const tools = [
  { label: 'Linux computer', detail: 'Your own machine in the cloud', href: '/lab', icon: 'monitor', bubble: colors.lilacSoft, tint: colors.violetDeep },
  { label: 'Web Lab', detail: 'Build a site and publish it', href: '/web-lab/sites', icon: 'globe', bubble: colors.greenSoft, tint: colors.green },
  { label: 'Code editor', detail: 'Run code in five languages', href: '/code', icon: 'code', bubble: colors.yellowSoft, tint: '#8A6A12' },
] as const;

const styles = StyleSheet.create({
  heading: { paddingHorizontal: 4, marginTop: 4 },
  tools: { flexDirection: 'row', gap: 10 },
  tool: { flex: 1, minHeight: 112, padding: 12, borderRadius: radii.lg, justifyContent: 'space-between' },
  toolIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
});
