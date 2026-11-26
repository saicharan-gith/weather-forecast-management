import { useState } from 'react';
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  DialogTrigger,
  Input,
  MessageBar,
} from '@fluentui/react-components';
import { Add24Regular, Delete24Regular, Edit24Regular } from '@fluentui/react-icons';
import DataTable from '../components/DataTable';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';
import PageHeader from '../components/PageHeader';
import { useLocations } from '../hooks/useLocations';
import type { DataTableColumn } from '../components/DataTable';
import type { Fl_locations } from '../generated/models/Fl_locationsModel';
import type { LocationInput } from '../types/weather';

interface LocationForm {
  name: string;
  country: string;
  latitude: string;
  longitude: string;
  timeZone: string;
  active: boolean;
}

const emptyForm: LocationForm = {
  name: '',
  country: '',
  latitude: '',
  longitude: '',
  timeZone: '',
  active: true,
};

function toForm(location: Fl_locations): LocationForm {
  return {
    name: location.fl_locationname ?? '',
    country: location.fl_country,
    latitude: String(location.fl_latitude),
    longitude: String(location.fl_longitude),
    timeZone: String(location.fl_timezone),
    active: location.statecode === 0,
  };
}

function toInput(form: LocationForm): LocationInput | string {
  const latitude = Number(form.latitude);
  const longitude = Number(form.longitude);
  const timeZone = Number(form.timeZone);

  if (!form.name.trim() || !form.country.trim()) {
    return 'Location name and country are required.';
  }
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    return 'Enter a valid latitude between -90 and 90.';
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return 'Enter a valid longitude between -180 and 180.';
  }
  if (!Number.isInteger(timeZone)) {
    return 'Enter a valid integer time zone code.';
  }

  return {
    name: form.name.trim(),
    country: form.country.trim(),
    latitude,
    longitude,
    timeZone,
    active: form.active,
  };
}

export default function LocationsPage() {
  const { locations, loading, error, refresh, create, update, remove } = useLocations();
  const [editing, setEditing] = useState<Fl_locations | null>(null);
  const [form, setForm] = useState<LocationForm>(emptyForm);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [operationError, setOperationError] = useState('');
  const [saving, setSaving] = useState(false);

  const beginCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setDialogOpen(true);
  };

  const beginEdit = (location: Fl_locations) => {
    setEditing(location);
    setForm(toForm(location));
    setFormError('');
    setDialogOpen(true);
  };

  const save = async () => {
    const input = toInput(form);
    if (typeof input === 'string') {
      setFormError(input);
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editing) await update(editing.fl_locationid, input);
      else await create(input);
      setDialogOpen(false);
    } catch (requestError) {
      setFormError(
        requestError instanceof Error ? requestError.message : 'Unable to save this location.',
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteLocation = async (location: Fl_locations) => {
    const name = location.fl_locationname || 'this location';
    if (!window.confirm(`Delete ${name}? This action cannot be undone.`)) return;
    setOperationError('');
    try {
      await remove(location.fl_locationid);
    } catch (requestError) {
      setOperationError(
        requestError instanceof Error ? requestError.message : `Unable to delete ${name}.`,
      );
    }
  };

  const columns: DataTableColumn<Fl_locations>[] = [
    {
      key: 'fl_locationname',
      label: 'Location',
      render: (item) => <strong>{item.fl_locationname || 'Unnamed location'}</strong>,
    },
    { key: 'fl_country', label: 'Country', render: (item) => item.fl_country },
    { key: 'fl_latitude', label: 'Latitude', render: (item) => item.fl_latitude },
    { key: 'fl_longitude', label: 'Longitude', render: (item) => item.fl_longitude },
    {
      key: 'statecode',
      label: 'Status',
      render: (item) => (
        <span className={`status-pill${item.statecode === 0 ? '' : ' status-inactive'}`}>
          {item.statecodename || (item.statecode === 0 ? 'Active' : 'Inactive')}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (item) => (
        <div className="row-actions">
          <Button
            appearance="subtle"
            icon={<Edit24Regular />}
            aria-label={`Edit ${item.fl_locationname || 'location'}`}
            onClick={() => beginEdit(item)}
          />
          <Button
            appearance="subtle"
            icon={<Delete24Regular />}
            aria-label={`Delete ${item.fl_locationname || 'location'}`}
            onClick={() => void deleteLocation(item)}
          />
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Locations"
        description="Manage Dataverse locations used by your forecasts."
        action={
          <Button appearance="primary" icon={<Add24Regular />} onClick={beginCreate}>
            Add location
          </Button>
        }
      />
      {error && <ErrorMessage message={error} onRetry={refresh} />}
      {operationError && <MessageBar intent="error">{operationError}</MessageBar>}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>All locations</h2>
            <p>{locations.length} configured locations</p>
          </div>
        </div>
        {loading ? <LoadingSpinner label="Loading locations" /> : (
          <DataTable
            items={locations}
            columns={columns}
            getRowId={(item) => item.fl_locationid}
            label="Dataverse locations"
          />
        )}
      </section>
      <Dialog open={dialogOpen} onOpenChange={(_, data) => setDialogOpen(data.open)}>
        <DialogSurface>
          <DialogBody>
            <DialogTitle>{editing ? 'Edit location' : 'Add location'}</DialogTitle>
            <DialogContent>
              <div className="form-fields location-form">
                <label className="field-label">Location name
                  <Input
                    value={form.name}
                    onChange={(_, data) => setForm((current) => ({ ...current, name: data.value }))}
                    placeholder="e.g. Brooklyn-Queens"
                  />
                </label>
                <label className="field-label">Country
                  <Input
                    value={form.country}
                    onChange={(_, data) => setForm((current) => ({ ...current, country: data.value }))}
                    placeholder="e.g. United States"
                  />
                </label>
                <div className="location-coordinate-fields">
                  <label className="field-label">Latitude
                    <Input
                      type="number"
                      value={form.latitude}
                      onChange={(_, data) => setForm((current) => ({ ...current, latitude: data.value }))}
                    />
                  </label>
                  <label className="field-label">Longitude
                    <Input
                      type="number"
                      value={form.longitude}
                      onChange={(_, data) => setForm((current) => ({ ...current, longitude: data.value }))}
                    />
                  </label>
                </div>
                <label className="field-label">Time zone code
                  <Input
                    type="number"
                    value={form.timeZone}
                    onChange={(_, data) => setForm((current) => ({ ...current, timeZone: data.value }))}
                  />
                </label>
                <Checkbox
                  checked={form.active}
                  label="Active location"
                  onChange={(_, data) => setForm((current) => ({ ...current, active: data.checked === true }))}
                />
                {formError && <MessageBar intent="error">{formError}</MessageBar>}
              </div>
            </DialogContent>
            <DialogActions>
              <DialogTrigger disableButtonEnhancement>
                <Button appearance="secondary">Cancel</Button>
              </DialogTrigger>
              <Button appearance="primary" onClick={() => void save()} disabled={saving}>
                {saving ? 'Saving…' : 'Save location'}
              </Button>
            </DialogActions>
          </DialogBody>
        </DialogSurface>
      </Dialog>
    </>
  );
}
