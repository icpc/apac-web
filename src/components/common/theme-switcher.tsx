"use client";

import { useTheme } from "@/components/common/theme-context";
import { Button } from "@/components/ui/button";

export function ThemeSwitcher() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="relative">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={toggleTheme}
        className="relative hover:bg-accent hover:text-accent-foreground"
        aria-label="Toggle theme"
      >
        {theme === "light" ? (
          <i className="ti ti-moon-filled text-lg leading-none text-yellow-500" aria-hidden="true" />
        ) : (
          <i className="ti ti-sun-filled text-lg leading-none text-[#fdba12]" aria-hidden="true" />
        )}
        <span className="sr-only">Toggle theme</span>
      </Button>
    </div>
  );
}

export default ThemeSwitcher;
