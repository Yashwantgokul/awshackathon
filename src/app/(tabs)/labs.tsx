import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Row, RowGroup } from '@/components/common/rows';
import { labArt } from '@/components/common/lab-art';
import { TabPage } from '@/components/common/tab-page';
import { Txt } from '@/components/common/txt';
import { PracticeCard, usePracticePaths } from '@/components/courses/practice-paths';
import { labSubjects } from '@/data/lab-subjects';
import { useT } from '@/i18n/strings';
import { colors } from '@/theme/tokens';

/** Challenges first, in the order a student should meet them. */
const ORDER = ['design-lab', 'rca-arena', 'dsa-quest', 'key-hunt'];

/**
 * Labs is where you do things instead of reading. Every challenge is the same big card as a
 * course, so none of them hides, and the three plain tools sit underneath.
 */
export default function LabsScreen() {
  const t = useT();
  const paths = usePracticePaths();
  const challenges = ORDER.map((id) => paths.find((p) => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);
  const go = (href: Href) => () => router.push(href);

  return (
    <TabPage color={colors.yellow} title={t('tabLabs')} subtitle="Run real systems. Break them. Fix them." image={labArt.laptop}>
      <Txt variant="kicker" color={colors.muted} style={styles.heading}>
        CHALLENGES
      </Txt>
      <View style={{ gap: 14 }}>
        {challenges.map((path) => (
          <PracticeCard key={path.id} path={path} />
        ))}
      </View>

      <Txt variant="kicker" color={colors.muted} style={styles.heading}>
        CORE SUBJECTS
      </Txt>
      <RowGroup>
        {labSubjects.map(({ id, title, detail, icon }) => (
          <Row
            key={id}
            icon={icon}
            label={title}
            detail={detail}
            onPress={go({ pathname: '/subject-labs/[subject]', params: { subject: id } })}
            bubble={subjectColors[id].bubble}
            tint={subjectColors[id].tint}
          />
        ))}
      </RowGroup>

      <Txt variant="kicker" color={colors.muted} style={styles.heading}>
        TOOLS
      </Txt>
      <RowGroup>
        <Row icon="monitor" label="Linux computer" detail="Your own machine in the cloud" onPress={go('/lab')} bubble={colors.lilacSoft} tint={colors.violetDeep} />
        <Row icon="globe" label="Web Lab" detail="Build a site and publish it" onPress={go('/web-lab/sites')} bubble={colors.greenSoft} tint={colors.green} />
        <Row icon="code" label="Code editor" detail="Run code in five languages" onPress={go('/code')} bubble={colors.yellowSoft} tint="#8A6A12" />
      </RowGroup>
    </TabPage>
  );
}

const subjectColors = {
  cn: { bubble: colors.lilacSoft, tint: colors.violetDeep },
  dbms: { bubble: colors.greenSoft, tint: colors.green },
  os: { bubble: colors.peach, tint: colors.orangeDeep },
};

const styles = StyleSheet.create({
  heading: { paddingHorizontal: 4, marginTop: 4 },
});
