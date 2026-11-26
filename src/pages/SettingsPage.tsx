import { Radio, RadioGroup, Select } from '@fluentui/react-components';
import PageHeader from '../components/PageHeader';
import { useAppTheme } from '../hooks/useAppTheme';
import {
  REFRESH_INTERVAL_OPTIONS,
  useRefreshInterval,
  type RefreshInterval,
} from '../hooks/useRefreshInterval';

export default function SettingsPage() {
  const { mode, setMode } = useAppTheme();
  const { intervalMinutes, setIntervalMinutes } = useRefreshInterval();

  return (
    <>
      <PageHeader
        title="Settings"
        description="Customize your workspace appearance and data refresh behavior."
      />
      <div className="settings-layout">
        <section className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>Appearance</h2>
              <p>Choose how the workspace looks on this device.</p>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <strong>Color theme</strong>
              <p>Use a light or dark interface.</p>
            </div>
            <RadioGroup
              layout="horizontal"
              value={mode}
              onChange={(_, data) => setMode(data.value as 'light' | 'dark')}
              aria-label="Color theme"
            >
              <Radio value="light" label="Light" />
              <Radio value="dark" label="Dark" />
            </RadioGroup>
          </div>
        </section>
        <section className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>Data refresh</h2>
              <p>Automatically reload data from Dataverse while a page is open.</p>
            </div>
          </div>
          <div className="settings-row">
            <div>
              <strong>Refresh interval</strong>
              <p>Saved in this browser and applied to open data views.</p>
            </div>
            <Select
              value={String(intervalMinutes)}
              onChange={(_, data) => {
                const minutes = Number(data.value);
                if (REFRESH_INTERVAL_OPTIONS.includes(minutes as RefreshInterval)) {
                  setIntervalMinutes(minutes as RefreshInterval);
                }
              }}
              aria-label="Automatic refresh interval"
            >
              <option value="0">Off</option>
              <option value="1">Every minute</option>
              <option value="5">Every 5 minutes</option>
              <option value="15">Every 15 minutes</option>
              <option value="30">Every 30 minutes</option>
            </Select>
          </div>
        </section>
      </div>
    </>
  );
}
