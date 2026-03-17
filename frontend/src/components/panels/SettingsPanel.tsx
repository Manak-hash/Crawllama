import { useState, useEffect } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { configService } from '@/services/configService';
import type { AppConfig, ConfigField } from '@/types/api';
import { CONFIG_SECTION_ORDER } from '@/utils/constants';

export function SettingsPanel() {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [localConfig, setLocalConfig] = useState<AppConfig | null>(null);

  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    setIsLoading(true);
    setError(null);
    try {
      console.log('[SettingsPanel] Loading config...');
      const data = await configService.getConfig();
      console.log('[SettingsPanel] Config loaded:', data);
      setConfig(data);
      setLocalConfig(JSON.parse(JSON.stringify(data))); // Deep clone
      setHasChanges(false);
      console.log('[SettingsPanel] Config state updated');
    } catch (err: any) {
      console.error('[SettingsPanel] Failed to load config:', err);
      setError(err.detail || err.message || 'Failed to load configuration');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!localConfig) return;

    setIsSaving(true);
    setError(null);
    setSuccess(false);

    try {
      await configService.updateConfig(localConfig);
      setConfig(localConfig);
      setHasChanges(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.detail || 'Failed to save configuration');
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (!config) return;

    if (confirm('Are you sure you want to reset to defaults?')) {
      setIsLoading(true);
      try {
        await configService.resetConfig();
        await loadConfig();
      } catch (err: any) {
        setError(err.detail || 'Failed to reset configuration');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleFieldChange = (
    section: keyof AppConfig,
    field: string,
    value: any
  ) => {
    if (!localConfig) {
      console.error('[SettingsPanel] No localConfig available');
      return;
    }

    console.log(`[SettingsPanel] Field change: ${section}.${field} =`, value);

    const newConfig = { ...localConfig };
    newConfig[section] = {
      ...newConfig[section],
      fields: {
        ...newConfig[section].fields,
        [field]: {
          ...newConfig[section].fields[field],
          value,
        },
      },
    };

    setLocalConfig(newConfig);
    setHasChanges(true);
  };

  const renderField = (sectionKey: keyof AppConfig, fieldKey: string, field: ConfigField) => {
    const value = field.value;

    switch (field.type) {
      case 'string':
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => handleFieldChange(sectionKey, fieldKey, e.target.value)}
            className="
              w-full px-3 py-2 cursor-text
              bg-slate-50 dark:bg-slate-900
              border border-slate-300 dark:border-slate-600
              rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
              text-slate-900 dark:text-slate-100
            "
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value ?? 0}
            min={field.min}
            max={field.max}
            step="any"
            onChange={(e) => handleFieldChange(sectionKey, fieldKey, parseFloat(e.target.value) || 0)}
            className="
              w-full px-3 py-2 cursor-text
              bg-slate-50 dark:bg-slate-900
              border border-slate-300 dark:border-slate-600
              rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
              text-slate-900 dark:text-slate-100
            "
          />
        );

      case 'boolean':
        return (
          <label className="flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => handleFieldChange(sectionKey, fieldKey, e.target.checked)}
              className="
                w-5 h-5 rounded cursor-pointer
                border-slate-300 dark:border-slate-600
                text-primary-600 focus:ring-primary-500
              "
            />
            <span className="ml-2 text-sm text-slate-700 dark:text-slate-300">
              {field.description || 'Enabled'}
            </span>
          </label>
        );

      case 'array':
        return (
          <input
            type="text"
            value={Array.isArray(value) ? value.join(', ') : ''}
            onChange={(e) =>
              handleFieldChange(sectionKey, fieldKey, e.target.value.split(',').map((s) => s.trim()))
            }
            placeholder="Comma-separated values"
            className="
              w-full px-3 py-2 cursor-text
              bg-slate-50 dark:bg-slate-900
              border border-slate-300 dark:border-slate-600
              rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
              text-slate-900 dark:text-slate-100
            "
          />
        );

      default:
        return (
          <input
            type="text"
            value={JSON.stringify(value)}
            readOnly
            className="
              w-full px-3 py-2 cursor-not-allowed
              bg-slate-100 dark:bg-slate-800
              border border-slate-300 dark:border-slate-600
              rounded-lg text-slate-500 dark:text-slate-400
            "
          />
        );
    }
  };

  if (isLoading && !config) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
        Failed to load configuration
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Settings
        </h2>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <span className="text-xs text-warning-600 dark:text-warning-400">
              Unsaved changes
            </span>
          )}
          <button
            onClick={handleReset}
            disabled={isLoading || isSaving}
            className="
              p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg
              transition-colors
              disabled:opacity-50 disabled:cursor-not-allowed
            "
            aria-label="Reset to defaults"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges || isLoading || isSaving}
            className="
              px-4 py-2 bg-primary-600 hover:bg-primary-700
              text-white rounded-lg
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
              flex items-center gap-2
            "
          >
            {isSaving ? (
              <>Saving...</>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div className="mb-4 p-3 bg-success-100 dark:bg-success-900/20 border border-success-500 text-success-700 dark:text-success-400 rounded-lg text-sm">
          Configuration saved successfully!
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-danger-100 dark:bg-danger-900/30 border border-danger-400 dark:border-danger-500/50 text-slate-900 dark:text-danger-200 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Settings sections */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {localConfig && CONFIG_SECTION_ORDER.map((sectionKey) => {
          const section = localConfig[sectionKey as keyof AppConfig];
          if (!section) return null;

          return (
            <div
              key={sectionKey}
              className="
                p-4 bg-slate-50 dark:bg-slate-900
                border border-slate-200 dark:border-slate-700
                rounded-lg
              "
            >
              <h3 className="text-md font-semibold text-slate-900 dark:text-white mb-1">
                {section.title}
              </h3>
              {section.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  {section.description}
                </p>
              )}

              <div className="space-y-4">
                {Object.entries(section.fields).map(([fieldKey, field]) => (
                  <div key={fieldKey}>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      {fieldKey}
                      {field.required && <span className="text-danger-500 ml-1">*</span>}
                    </label>
                    {renderField(sectionKey as keyof AppConfig, fieldKey, field)}
                    {field.description && field.type !== 'boolean' && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {field.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
