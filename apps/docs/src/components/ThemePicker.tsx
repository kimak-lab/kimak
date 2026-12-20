import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  buttonAttrs,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@kimak/ui-react";
import { chromeIdleVariant } from "../lib/chrome";
import {
  getServerThemePreference,
  getThemePreference,
  isThemePreference,
  setThemePreference,
  subscribeThemePreference,
  THEME_PREFERENCES,
  themeLabels,
  type ThemePreference,
} from "../lib/theme";

const themeIcons: Record<ThemePreference, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

/** The light / dark / system menu in the header: a Kimak Dropdown Menu with radio items. */
export function ThemePicker() {
  const current = useSyncExternalStore(
    subscribeThemePreference,
    getThemePreference,
    getServerThemePreference,
  );

  return (
    <DropdownMenu align="end">
      <DropdownMenuTrigger
        {...buttonAttrs({ variant: chromeIdleVariant, size: "icon-sm" })}
        aria-label={`Theme: ${themeLabels[current]}`}
        title="Theme"
      >
        {/* Resolved theme comes from `html.dark`, so the icon never flashes on hydrate. */}
        <Sun className="dark:hidden" aria-hidden="true" />
        <Moon className="hidden dark:inline" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent aria-label="Theme" className="w-40">
        <DropdownMenuRadioGroup
          value={current}
          onValueChange={(value) => {
            if (isThemePreference(value)) setThemePreference(value);
          }}
        >
          {THEME_PREFERENCES.map((preference) => {
            const Icon = themeIcons[preference];
            return (
              <DropdownMenuRadioItem key={preference} value={preference}>
                <Icon aria-hidden="true" />
                {themeLabels[preference]}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
