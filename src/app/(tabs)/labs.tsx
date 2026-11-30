import { router, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Row, RowGroup } from '@/components/common/rows';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { usePracticePaths } from '@/components/courses/practice-paths';
import { DesignLabCard } from '@/components/labs/design-lab-card';
import { labSubjects } from '@/data/lab-subjects';
import { useT } from '@/i18n/strings';
import { colors, space } from '@/theme/tokens';

/**
 * Labs is where you do things instead of reading: the System Design Lab first, because it is
 * the headline, then the smaller practice labs as a plain list.
 */
export default function LabsScreen() {
  const t = useT();
  const paths = usePracticePaths();
  const progress = (id: string) => {
    const p = paths.find((x) => x.id === id);
    return p && p.total ? `${p.done}/${p.total}` : undefined;
  };
  const go = (href: Href) => () => router.push(href);

  return (
    <Screen withTabBar>
      <View style={styles.page}>
        <View style={{ gap: 4 }}>
          <Txt variant="display" style={{ fontSize: 32 }}>
            {t('tabLabs')}
          </Txt>
          <Txt variant="small" color={colors.muted}>
            Learn by doing it on a real system.
          </Txt>
        </View>

        <DesignLabCard />

        <RowGroup title="Core subjects">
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

        <RowGroup title="Practice">
          <Row icon="monitor" label="Linux computer" detail="Your own machine in the cloud" onPress={go('/lab')} bubble={colors.lilacSoft} tint={colors.violetDeep} />
          <Row icon="lock" label="Key Hunt" detail="Unlock rooms with Linux commands" value={progress('key-hunt')} onPress={go('/hunt')} bubble={colors.peach} tint={colors.orangeDeep} />
          <Row icon="target" label="RCA Arena" detail="Find the cause of an outage" value={progress('rca-arena')} onPress={go('/rca')} bubble={colors.greenSoft} tint={colors.green} />
          <Row icon="layers" label="DSA Quest" detail="Solve problems with hidden tests" value={progress('dsa-quest')} onPress={go('/dsa')} bubble={colors.yellowSoft} tint="#8A6A12" />
        </RowGroup>

        <RowGroup title="Build">
          <Row icon="globe" label="Web Lab" detail="Make a site and publish it" onPress={go('/web-lab/sites')} bubble={colors.greenSoft} tint={colors.green} />
          <Row icon="code" label="Code editor" detail="Run code in five languages" onPress={go('/code')} bubble={colors.lilacSoft} tint={colors.violetDeep} />
        </RowGroup>
      </View>
    </Screen>
  );
}

const subjectColors = {
  cn: { bubble: colors.lilacSoft, tint: colors.violetDeep },
  dbms: { bubble: colors.greenSoft, tint: colors.green },
  os: { bubble: colors.peach, tint: colors.orangeDeep },
};

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, gap: space.xl },
});
