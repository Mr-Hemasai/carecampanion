import _React, { useState, useEffect } from 'react';
import { Card as _Card, CardHeader as _CardHeader, CardTitle as _CardTitle, CardContent as _CardContent, CardDescription as _CardDescription } from '../../components/ui/card.jsx';
import { Label } from '../../components/ui/label.jsx';
import { Button } from '../../components/ui/button.jsx';
import { Slider } from '../../components/ui/slider.jsx';
import { Sun as _Sun, Moon as _Moon, Contrast as _Contrast, MessageSquare as _MessageSquare, Languages as _Languages, Volume2 as _Volume2, Settings2 as _Settings2 } from 'lucide-react';
// Custom Toggle Switch component
const ToggleSwitch = ({ checked, onChange, className = '' }) => (
  <button type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
      checked ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'
    } ${className}`}
  >
    <span
      className={`block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition-transform ${
        checked ? 'translate-x-6' : 'translate-x-0.5'
      }`}
    />
  </button>
);
import { cn } from '../../lib/utils.js';

const SettingsSection = ({ title, description, icon: Icon, children, className }) => (
  <div className={cn("space-y-4 p-5 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm", className)}>
    <div className="flex items-start space-x-3">
      <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
        {description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {description}
          </p>
        )}
        <div className="mt-4">
          {children}
        </div>
      </div>
    </div>
  </div>
);

const ColorModeOption = ({ mode: _mode, active, onClick, children }) => (
  <button type="button"
    onClick={onClick}
    className={cn(
      "flex-1 p-3 rounded-lg border-2 transition-all flex flex-col items-center",
      active 
        ? 'border-primary bg-primary/5 dark:bg-primary/10' 
        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
    )}
  >
    {children}
  </button>
);

const AccessibilitySettings = () => {
  // State management
  const [fontSize, setFontSize] = useState(() => {
    return parseInt(localStorage.getItem('fontSize') || '16', 10);
  });
  
  const [colorMode, setColorMode] = useState(() => {
    return localStorage.getItem('colorMode') || 'light';
  });
  
  const [voiceAssistant, setVoiceAssistant] = useState(() => {
    return JSON.parse(localStorage.getItem('voiceAssistant') || 'false');
  });

  // Effects
  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;
    localStorage.setItem('fontSize', fontSize.toString());
  }, [fontSize]);

  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark', 'high-contrast');
    document.documentElement.classList.add(colorMode);
    localStorage.setItem('colorMode', colorMode);
  }, [colorMode]);
  
  useEffect(() => {
    localStorage.setItem('voiceAssistant', JSON.stringify(voiceAssistant));
  }, [voiceAssistant]);

  // Handlers
  const handleFontSizeChange = (value) => {
    setFontSize(value[0]);
  };

  const toggleColorMode = (mode) => {
    setColorMode(mode);
  };
  
  const toggleVoiceAssistant = () => {
    setVoiceAssistant(prev => !prev);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Accessibility</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Customize your experience with these accessibility settings
        </p>
      </div>

      <div className="space-y-6">
        {/* Display Settings */}
        <SettingsSection 
          title="Display"
          description="Adjust visual elements for better readability"
          icon={_Settings2}
        >
          <div className="space-y-6">
            {/* Font Size */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Text Size
                </Label>
                <span className="text-sm font-mono bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                  {fontSize}px
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-500 dark:text-gray-400">A</span>
                <Slider
                  value={[fontSize]}
                  min={12}
                  max={24}
                  step={1}
                  onValueChange={handleFontSizeChange}
                  className="flex-1"
                />
                <span className="text-sm text-gray-500 dark:text-gray-400">A</span>
              </div>
            </div>

            {/* Color Theme */}
            <div>
              <Label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Color Theme
              </Label>
              <div className="grid grid-cols-3 gap-3">
                <ColorModeOption 
                  mode="light" 
                  active={colorMode === 'light'}
                  onClick={() => toggleColorMode('light')}
                >
                  <div className="w-full h-12 mb-2 rounded bg-gradient-to-br from-white to-gray-100 border border-gray-200"></div>
                  <span className="text-sm font-medium">Light</span>
                </ColorModeOption>
                
                <ColorModeOption 
                  mode="dark" 
                  active={colorMode === 'dark'}
                  onClick={() => toggleColorMode('dark')}
                >
                  <div className="w-full h-12 mb-2 rounded bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700"></div>
                  <span className="text-sm font-medium">Dark</span>
                </ColorModeOption>
                
                <ColorModeOption 
                  mode="high-contrast" 
                  active={colorMode === 'high-contrast'}
                  onClick={() => toggleColorMode('high-contrast')}
                >
                  <div className="w-full h-12 mb-2 rounded bg-gradient-to-br from-blue-900 via-purple-900 to-black border-2 border-white"></div>
                  <span className="text-sm font-medium">High Contrast</span>
                </ColorModeOption>
              </div>
            </div>
          </div>
        </SettingsSection>

        {/* Voice Controls */}
        <SettingsSection 
          title="Voice Controls"
          description="Enable voice commands and feedback"
          icon={_Volume2}
        >
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-900 dark:text-white">
                Voice Assistant
              </Label>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {voiceAssistant 
                  ? 'Voice commands are enabled' 
                  : 'Enable to use voice commands'}
              </p>
            </div>
            <ToggleSwitch 
              checked={voiceAssistant}
              onChange={toggleVoiceAssistant}
            />
          </div>
        </SettingsSection>
      </div>

      {/* Apply button */}
      <div className="pt-2">
        <Button size="lg" className="w-full">
          Save Changes
        </Button>
      </div>

      {/* Hidden style tag for font size changes */}
      <style dangerouslySetInnerHTML={{
        __html: `
          :root {
            --font-size: ${fontSize}px;
          }
          body {
            font-size: var(--font-size);
          }
        `
      }} />
    </div>
  );
};

export default AccessibilitySettings;