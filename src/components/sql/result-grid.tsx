import { ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { ResultTable } from '@/types/dsa';

const MAX_ROWS = 50;

export const showCell = (value: string | number | null) => (value === null ? 'NULL' : String(value));

type Props = {
  table: ResultTable;
  /** A caption above the grid, such as a table name. */
  title?: string;
  dark?: boolean;
  /** Rows to tint red, for answers that differ from the expected result. */
  badRows?: number[];
};

/** Query output or table data as a grid that scrolls sideways, so phones never squeeze columns. */
export function ResultGrid({ table, title, dark = false, badRows }: Props) {
  const fg = dark ? colors.surface : colors.ink;
  const head = dark ? colors.slate : colors.surfaceAlt;
  const line = dark ? colors.slate : colors.hairline;
  const shown = table.rows.slice(0, MAX_ROWS);
  const label = `${title ? `${title}. ` : ''}${table.columns.length} columns, ${table.rows.length} rows`;

  return (
    <View style={[styles.wrap, { backgroundColor: dark ? colors.ink : colors.white, borderColor: line }]} accessible accessibilityLabel={label}>
      {!!title && (
        <View style={[styles.title, { borderBottomColor: line }]}>
          <Txt variant="label" color={dark ? colors.white : colors.ink}>{title}</Txt>
          <Txt variant="small" color={colors.subtle}>{`${table.rows.length} ${table.rows.length === 1 ? 'row' : 'rows'}`}</Txt>
        </View>
      )}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View>
          <View style={[styles.row, { backgroundColor: head }]}>
            {table.columns.map((column, i) => (
              <Txt key={`${column}-${i}`} variant="mono" color={dark ? colors.white : colors.ink} numberOfLines={1} style={[styles.cell, styles.headCell]}>
                {column}
              </Txt>
            ))}
          </View>
          {shown.map((row, r) => (
            <View key={r} style={[styles.row, { borderTopColor: line }, styles.bodyRow, badRows?.includes(r) && styles.bad]}>
              {row.map((value, c) => (
                <Txt key={c} variant="mono" numberOfLines={1} color={value === null ? colors.subtle : fg} style={styles.cell}>
                  {showCell(value)}
                </Txt>
              ))}
            </View>
          ))}
          {!table.rows.length && (
            <Txt variant="small" color={colors.subtle} style={styles.empty}>
              No rows
            </Txt>
          )}
          {table.rows.length > MAX_ROWS && (
            <Txt variant="small" color={colors.subtle} style={styles.empty}>
              {`${table.rows.length - MAX_ROWS} more rows not shown`}
            </Txt>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radii.md, borderWidth: 1, overflow: 'hidden' },
  title: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingHorizontal: 12, paddingVertical: 8, borderBottomWidth: 1 },
  row: { flexDirection: 'row' },
  bodyRow: { borderTopWidth: 1 },
  cell: { minWidth: 76, maxWidth: 200, paddingHorizontal: 10, paddingVertical: 7, fontSize: 13 },
  headCell: { fontWeight: '700' },
  bad: { backgroundColor: 'rgba(231,76,60,0.18)' },
  empty: { paddingHorizontal: 10, paddingVertical: 8 },
});
