import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Row, RowGroup, ToggleRow } from '@/components/common/rows';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { useAuth } from '@/auth/auth-provider';
import { languages } from '@/i18n/strings';
import { useAppStore } from '@/state/app-store';
import { useCloudSync } from '@/state/cloud-sync';
import { colors, radii, space } from '@/theme/tokens';

export default function SettingsScreen() {
  const { state, actions } = useAppStore();
  const { status, user, signOut } = useAuth();
  const { error: syncError } = useCloudSync();
  const s = state.settings;
  const [confirmReset, setConfirmReset] = useState(false);
  const language = languages.find((l) => l.code === state.language);

  return (
    <Screen>
      <ScreenHeader fallback="/profile" title="Settings" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <RowGroup title="Account">
          {status === 'signedIn' ? (
            <>
              <Row
                icon="shield"
                label={user?.name ?? 'Signed in with Google'}
                detail={syncError ?? user?.email ?? 'Your progress is saved to your account'}
                bubble={colors.greenSoft}
                tint={colors.green}
              />
              <Row
                icon="refresh"
                label="Sign out"
                onPress={async () => {
                  await signOut();
                  actions.clearLocal();
                  router.replace('/sign-in');
                }}
              />
            </>
          ) : (
            <Row
              icon="shield"
              label="Sign in with Google"
              detail="Save your progress to your account"
              onPress={() => router.replace('/sign-in')}
            />
          )}
        </RowGroup>

        <RowGroup title="Language">
          <Row
            icon="translate"
            label="App language"
            value={language?.native}
            bubble={colors.peach}
            tint={colors.orangeDeep}
            onPress={() => router.push({ pathname: '/onboarding/language', params: { from: 'settings' } })}
          />
        </RowGroup>

        <RowGroup title="Notifications">
          <ToggleRow
            icon="bell"
            label="Daily study reminder"
            detail="A gentle nudge at 6:00 PM"
            value={s.reminders}
            onChange={(v) => actions.updateSettings({ reminders: v })}
            bubble={colors.yellowSoft}
            tint="#8A6A12"
          />
          <ToggleRow
            icon="trophy"
            label="Achievement alerts"
            value={s.achievementAlerts}
            onChange={(v) => actions.updateSettings({ achievementAlerts: v })}
            bubble={colors.lilacSoft}
            tint={colors.violetDeep}
          />
          <ToggleRow
            icon="calendar"
            label="Weekly summary"
            detail="Your progress every Sunday"
            value={s.weeklySummary}
            onChange={(v) => actions.updateSettings({ weeklySummary: v })}
          />
        </RowGroup>


        <RowGroup title="Accessibility">
          <ToggleRow
            icon="textSize"
            label="Larger text"
            detail="Increase text size across the app"
            value={s.largeText}
            onChange={(v) => actions.updateSettings({ largeText: v })}
            bubble={colors.greenSoft}
            tint={colors.green}
          />
          <ToggleRow
            icon="motion"
            label="Reduce motion"
            detail="Fewer animations"
            value={s.reduceMotion}
            onChange={(v) => actions.updateSettings({ reduceMotion: v })}
          />
        </RowGroup>

        <RowGroup title="Privacy and about">
          <Row icon="shield" label="Privacy" detail="How your data is handled" onPress={() => router.push('/about')} bubble={colors.greenSoft} tint={colors.green} />
          <Row icon="help" label="Help and support" onPress={() => router.push('/help')} />
          <Row icon="info" label="About EduCloud" value="v1.0 preview" onPress={() => router.push('/about')} />
        </RowGroup>

        <RowGroup title="Demo tools">
          <ToggleRow
            icon="wifi"
            label="Simulate lab failure"
            detail="Next lab launch shows the error and retry screen"
            value={s.simulateLabFailure}
            onChange={(v) => actions.updateSettings({ simulateLabFailure: v })}
            bubble={colors.peach}
            tint={colors.orangeDeep}
          />
          <Row icon="refresh" label="Reset demo progress" danger onPress={() => setConfirmReset(true)} />
        </RowGroup>

        <Txt variant="small" color={colors.subtle} align="center">
          Settings are stored on this device for the current session.
        </Txt>
      </View>

      <Modal visible={confirmReset} transparent animationType="fade" onRequestClose={() => setConfirmReset(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <View style={styles.dialogIcon}>
              <Icon name="refresh" size={24} color={colors.red} />
            </View>
            <Txt variant="h2" align="center">
              Reset demo progress?
            </Txt>
            <Txt variant="body" color={colors.muted} align="center">
              XP, lessons, badges and your profile go back to the starting demo values.
            </Txt>
            <Button
              label="Reset progress"
              onPress={() => {
                setConfirmReset(false);
                actions.resetDemo();
                router.replace('/home');
              }}
              style={{ alignSelf: 'stretch' }}
            />
            <Button label="Cancel" variant="secondary" onPress={() => setConfirmReset(false)} style={{ alignSelf: 'stretch' }} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.xl },
  backdrop: { flex: 1, backgroundColor: 'rgba(13,13,15,0.6)', justifyContent: 'center', padding: space.xl },
  dialog: { backgroundColor: colors.white, borderRadius: radii.xl, padding: space.xl, gap: space.md, alignItems: 'center' },
  dialogIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.redSoft, alignItems: 'center', justifyContent: 'center' },
});
