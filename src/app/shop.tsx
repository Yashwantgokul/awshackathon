import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Screen } from '@/components/common/screen';
import { Toast, useToast } from '@/components/common/toast';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { Coin, StatIcon } from '@/components/game/game-icon';
import { SpinningCoin } from '@/components/game/rewards';
import { shopItems, type ShopItemId } from '@/data/quests';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

/** Coin shop: streak freezes, XP boosts and a cosmetic avatar frame. */
export default function ShopScreen() {
  const { state, actions } = useAppStore();
  const toast = useToast();

  const art: Record<ShopItemId, React.ReactNode> = {
    freeze: (
      <View style={[styles.itemArt, { backgroundColor: '#DDF1FF' }]}>
        <StatIcon name="streakOff" size={40} />
        <View style={styles.ice} />
      </View>
    ),
    boost: (
      <View style={[styles.itemArt, { backgroundColor: colors.yellowSoft }]}>
        <StatIcon name="xp" size={40} />
        <Txt variant="label" style={styles.times}>
          2×
        </Txt>
      </View>
    ),
    frame: (
      <View style={[styles.itemArt, { backgroundColor: colors.lilacSoft }]}>
        <View style={styles.goldRing}>
          <Avatar name={state.profile.name} avatar={state.profile.avatar} size={46} />
        </View>
      </View>
    ),
  };

  const buy = (id: ShopItemId, title: string) => {
    const ok = actions.buy(id);
    toast.show(ok ? `${title} added to your bag.` : 'Not enough coins yet. Finish a quest to earn more!');
  };

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <ScreenHeader fallback="/progress" title="Shop" right={<View style={{ width: 46 }} />} />
        <View style={styles.body}>
          <View style={styles.hero}>
            <Byte size={110} pose="wave" mood="excited" />
            <View style={{ flex: 1, gap: 4 }}>
              <Txt variant="kicker" color={colors.subtle}>
                YOUR WALLET
              </Txt>
              <View style={styles.balance}>
                <SpinningCoin size={30} />
                <Txt variant="display" color={colors.white} style={{ fontSize: 36, lineHeight: 40 }}>
                  {state.coins}
                </Txt>
              </View>
              <Txt variant="small" color={colors.subtle}>
                Earn coins from lessons, labs and daily quests.
              </Txt>
            </View>
          </View>

          {shopItems.map((item) => {
            const owned = state.inventory[item.id];
            const full = owned >= item.max;
            const afford = state.coins >= item.price;
            return (
              <View key={item.id} style={styles.item}>
                {art[item.id]}
                <View style={{ flex: 1, gap: 3 }}>
                  <Txt variant="title">{item.title}</Txt>
                  <Txt variant="small" color={colors.muted}>
                    {item.description}
                  </Txt>
                  <Txt variant="small" color={colors.violetDeep}>
                    {item.id === 'frame' ? (owned ? 'Equipped' : 'Not owned') : `In your bag: ${owned}/${item.max}`}
                  </Txt>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={full ? `${item.title}, owned` : `Buy ${item.title} for ${item.price} coins`}
                  disabled={full}
                  onPress={() => buy(item.id, item.title)}
                  style={[styles.buy, full ? styles.buyOwned : afford ? styles.buyReady : styles.buyShort]}>
                  {full ? (
                    <Txt variant="label" color={colors.muted}>
                      Owned
                    </Txt>
                  ) : (
                    <>
                      <Coin size={16} />
                      <Txt variant="label">{item.price}</Txt>
                    </>
                  )}
                </Pressable>
              </View>
            );
          })}

          <View style={styles.note}>
            <Coin size={18} />
            <Txt variant="small" color={colors.muted} style={{ flex: 1 }}>
              Coins are for fun and never cost real money.
            </Txt>
          </View>
        </View>
      </Screen>
      <Toast message={toast.message} />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.md },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: space.lg,
    paddingLeft: 8,
    borderRadius: radii.xl,
    backgroundColor: colors.charcoal,
    marginBottom: space.sm,
  },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  itemArt: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  ice: {
    position: 'absolute',
    inset: 10,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#8CCBFF',
    backgroundColor: 'rgba(140,203,255,0.25)',
  },
  times: { position: 'absolute', right: 6, bottom: 4, fontSize: 13 },
  goldRing: { padding: 3, borderRadius: 30, backgroundColor: '#F2C14E' },
  buy: {
    minWidth: 76,
    height: 42,
    paddingHorizontal: 12,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  buyReady: { backgroundColor: colors.yellow, borderBottomWidth: 3, borderBottomColor: '#C9962A' },
  buyShort: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.hairline },
  buyOwned: { backgroundColor: 'transparent' },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: space.sm },
});
