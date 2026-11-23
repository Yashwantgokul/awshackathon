import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { DesignDecisions, DesignScenario } from '@/types/design';

type Box = { key: string; icon: IconName; label: string; note?: string; accent?: boolean };

function Tile({ box }: { box: Box }) {
  return (
    <View style={[styles.tile, box.accent && styles.tileAccent]}>
      <Icon name={box.icon} size={15} color={box.accent ? colors.ink : colors.white} />
      <View style={{ flexShrink: 1 }}>
        <Txt variant="label" color={box.accent ? colors.ink : colors.white} style={{ fontSize: 12 }} numberOfLines={1}>
          {box.label}
        </Txt>
        {box.note && (
          <Txt variant="small" color={box.accent ? '#4A2A16' : colors.subtle} style={styles.note} numberOfLines={1}>
            {box.note}
          </Txt>
        )}
      </View>
    </View>
  );
}

/** Live picture of what will actually be deployed for the current choices. */
export function Architecture({ scenario, decisions }: { scenario: DesignScenario; decisions: DesignDecisions }) {
  const instances = Number(decisions.instances);
  const useQueue = decisions.processing === 'queue';
  const hasIndex = !!decisions.index && decisions.index !== 'none';

  const rows: Box[][] = [
    [{ key: 'k6', icon: 'bolt', label: 'k6 load test', note: `${scenario.load.rate} requests/s` }],
    [{ key: 'lb', icon: 'layers', label: 'Load balancer' }],
    [{ key: 'app', icon: 'cpu', label: instances === 1 ? '1 app server' : `${instances} app servers`, accent: instances > 1 }],
  ];
  const middle: Box[] = [];
  if (decisions.cache === 'redis') middle.push({ key: 'cache', icon: 'bolt', label: 'Redis cache', accent: true });
  if (useQueue) {
    middle.push({ key: 'queue', icon: 'list', label: 'Redis queue', accent: true });
    const workers = Number(decisions.workers);
    middle.push({ key: 'workers', icon: 'task', label: workers === 1 ? '1 worker' : `${workers} workers`, accent: true });
  }
  if (middle.length) rows.push(middle);
  const data: Box[] = [
    { key: 'db', icon: 'grid', label: 'Postgres', note: decisions.index ? (hasIndex ? 'Indexed' : 'No index') : undefined, accent: hasIndex },
  ];
  if (decisions.replica === 'one') data.push({ key: 'replica', icon: 'grid', label: 'Read replica', accent: true });
  rows.push(data);

  const summary = rows.flat().map((b) => b.label).join(', then ');
  return (
    <View style={styles.root} accessible accessibilityLabel={`Your architecture: ${summary}`}>
      {rows.map((row, i) => (
        <View key={row[0].key} style={{ alignItems: 'center' }}>
          {i > 0 && <View style={styles.link} />}
          <View style={styles.row}>
            {row.map((box) => (
              <Tile key={box.key} box={box} />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { padding: 14, borderRadius: radii.lg, backgroundColor: colors.charcoal },
  row: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 6 },
  link: { width: 2, height: 12, backgroundColor: colors.slate },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    minHeight: 40,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: colors.slate,
  },
  tileAccent: { backgroundColor: colors.orange },
  note: { fontSize: 10.5, lineHeight: 13 },
});
