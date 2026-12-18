"use client";

import { MyInfoGateScreen, MyInfoScreen } from "@/components/account/MyInfoScreens";
import { MyPageScreen } from "@/components/account/MyPageScreen";
import { AuthScreens, GuestGateScreen } from "@/components/auth/AuthScreens";
import {
  BadgesScreen,
  CollectorPassportScreen,
} from "@/components/gamification/PassportBadges";
import { RewardBoxModal } from "@/components/gamification/RewardBoxModal";
import { FloatingMenu } from "@/components/hud/FloatingMenu";
import { LogoutModal } from "@/components/hud/LogoutModal";
import { MemberLockModal } from "@/components/hud/MemberLockModal";
import { TopHud } from "@/components/hud/TopHud";
import { AiLoadingScreen } from "@/components/hunt/AiLoadingScreen";
import { DropBagScreen } from "@/components/hunt/DropBagScreen";
import { DropDossierScreen } from "@/components/hunt/DropDossierScreen";
import { HunterFlipScreen } from "@/components/hunt/HunterFlipScreen";
import { HypeDialScreen } from "@/components/hunt/HypeDialScreen";
import { SwipeDeckScreen } from "@/components/hunt/SwipeDeckScreen";
import { IntroScreen } from "@/components/intro/IntroScreen";
import { AnimationLab } from "@/components/lab/AnimationLab";
import { GachaModal } from "@/components/lobby/GachaModal";
import { LobbyScreen } from "@/components/lobby/LobbyScreen";
import { WalletCard } from "@/components/lobby/WalletCard";
import { SessionBootstrap } from "@/components/SessionBootstrap";
import { SystemStatusScreen } from "@/components/system/SystemStatusScreen";
import { Toast } from "@/components/ui/Toast";
import { useI18n } from "@/hooks/useI18n";
import {
  useResolvedLayoutMode,
  type ResolvedLayout,
} from "@/hooks/useResolvedLayoutMode";
import { DesktopShell } from "@/layouts/desktop/Shell";
import { MobileLandscapeShell } from "@/layouts/mobile_landscape/Shell";
import { MobilePortraitShell } from "@/layouts/mobile_portrait/Shell";
import { getWalletCard } from "@/lib/lobby/walletCards";
import { useAppStore, type ScreenId } from "@/store/useAppStore";

export function AppShell() {
  const screen = useAppStore((s) => s.screen);
  const layout = useResolvedLayoutMode();

  return (
    <>
      <SessionBootstrap />
      {screen === "intro" ? (
        <>
          <IntroScreen />
          <Toast />
          <RewardBoxModal />
        </>
      ) : (
        <AppShellMain layout={layout} screen={screen} />
      )}
    </>
  );
}

function AppShellMain({
  layout,
  screen,
}: {
  layout: ResolvedLayout;
  screen: Exclude<ScreenId, "intro">;
}) {
  const { t } = useI18n();
  const selectedCategory = useAppStore((s) => s.selectedCategory);
  const setGachaOpen = useAppStore((s) => s.setGachaOpen);
  const beginHuntFlow = useAppStore((s) => s.beginHuntFlow);

  let main;
  switch (screen) {
    case "lobby":
      main = <LobbyScreen layout={layout} />;
      break;
    case "login":
      main = <AuthScreens mode="login" />;
      break;
    case "signup":
      main = <AuthScreens mode="signup" />;
      break;
    case "guestGate":
      main = <GuestGateScreen />;
      break;
    case "hunterFlip":
      main = (
        <HunterFlipScreen
          key={`hunt-${selectedCategory ?? "none"}`}
        />
      );
      break;
    case "hypeDial":
      main = <HypeDialScreen />;
      break;
    case "aiLoading":
      main = <AiLoadingScreen />;
      break;
    case "swipeDeck":
      main = <SwipeDeckScreen />;
      break;
    case "dropDossier":
    case "routePlanner":
      main = <DropDossierScreen />;
      break;
    case "myInfoGate":
      main = <MyInfoGateScreen />;
      break;
    case "myInfo":
      main = <MyInfoScreen />;
      break;
    case "myPage":
      main = <MyPageScreen />;
      break;
    case "collectorPassport":
      main = <CollectorPassportScreen />;
      break;
    case "dropBag":
      main = <DropBagScreen />;
      break;
    case "badges":
      main = <BadgesScreen />;
      break;
    case "systemStatus":
      main = <SystemStatusScreen />;
      break;
    case "animationLab":
      main = <AnimationLab />;
      break;
    default:
      main = <LobbyScreen layout={layout} />;
  }

  const previewCard = getWalletCard(selectedCategory ?? "lucky_drop");
  const preview = (
    <div className="space-y-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-ink">
        Preview · 40%
      </p>
      <WalletCard
        card={previewCard}
        onOpen={() => {
          if (previewCard.id === "lucky_drop") setGachaOpen(true);
          else beginHuntFlow(previewCard.id);
        }}
      />
    </div>
  );

  const sidebar = (
    <div className="space-y-3 text-sm text-muted-ink">
      <p className="font-bold text-primary-ink">{t("app.name")}</p>
      <p>{t("lobby.subtitle")}</p>
      <p className="text-xs">
        {selectedCategory
          ? t(getWalletCard(selectedCategory).titleKey)
          : t("lobby.card01")}
      </p>
    </div>
  );

  let framed = main;
  if (layout === "desktop") {
    framed = <DesktopShell sidebar={sidebar}>{main}</DesktopShell>;
  } else if (layout === "landscape") {
    framed = (
      <MobileLandscapeShell preview={preview}>{main}</MobileLandscapeShell>
    );
  } else {
    framed = <MobilePortraitShell>{main}</MobilePortraitShell>;
  }

  return (
    <>
      <div
        className="relative min-h-[100dvh] min-w-0 overflow-x-hidden"
        data-testid="app-shell"
        data-layout={layout}
      >
        <TopHud />
        {framed}
        <LogoutModal />
        <MemberLockModal />
        <GachaModal />
        <RewardBoxModal />
        <Toast />
      </div>
      {/* Outside overflow clip so FAB never gets trapped (GrantDeck lesson). */}
      <FloatingMenu />
    </>
  );
}
