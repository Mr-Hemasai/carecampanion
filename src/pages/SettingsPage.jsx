import _React, { useState as _useState } from 'react';
import SettingsHeader from '../components/settings/SettingsHeader.jsx';
import SettingsTabs from '../components/settings/SettingsTabs.jsx';

const SettingsPage = () => {
  return (
    <div className="space-y-8">
      <SettingsHeader />
      <SettingsTabs />
    </div>
  );
};

export default SettingsPage;