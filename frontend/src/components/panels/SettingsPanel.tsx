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
      const data = await configService.getConfig();
      setConfig(data);
      setLocalConfig(JSON.parse(JSON.stringify(data))); // Deep clone
      setHasChanges(false);
    } catch (err: any) {
      setError(err.detail || 'Failed to load configuration');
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
    if (!localConfig) return;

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
            value={value}
            onChange={(e) => handleFieldChange(sectionKey, fieldKey, e.target.value)}
            className="
              w-full px-3 py-2
              bg-gray-50 dark:bg-gray-900
              border border-gray-300 dark:border-gray-600
              rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
              text-gray-900 dark:text-gray-100
            "
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={value}
            min={field.min}
            max={field.max}
            onChange={(e) => handleFieldChange(sectionKey, fieldKey, parseFloat(e.target.value))}
            className="
              w-full px-3 py-2
              bg-gray-50 dark:bg-gray-900
              border border-gray-300 dark:border-gray-600
              rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
              text-gray-900 dark:text-gray-100
            "
          />
        );

      case 'boolean':
        return (
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={value}
              onChange={(e) => handleFieldChange(sectionKey, fieldKey, e.target.checked)}
              className="
                w-5 h-5 rounded
                border-gray-300 dark:border-gray-600
                text-primary-600 focus:ring-primary-500
              "
            />
            <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">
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
              w-full px-3 py-2
              bg-gray-50 dark:bg-gray-900
              border border-gray-300 dark:border-gray-600
              rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500
              text-gray-900 dark:text-gray-100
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
              w-full px-3 py-2
              bg-gray-100 dark:bg-gray-800
              border border-gray-300 dark:border-gray-600
              rounded-lg text-gray-500 dark:text-gray-400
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
      <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
        Failed to load configuration
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Settings
        </h2>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <span className="text-xs text-orange-600 dark:text-orange-400">
              Unsaved changes
            </span>
          )}
          <button
            onClick={handleReset}
            disabled={isLoading || isSaving}
            className="
              p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg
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
        <div className="mb-4 p-3 bg-green-100 dark:bg-green-900 border border-green-400 text-green-700 dark:text-green-300 rounded-lg text-sm">
          Configuration saved successfully!
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Settings sections */}
      <div className="flex-1 overflow-y-auto space-y-6">
        {CONFIG_SECTION_ORDER.map((sectionKey) => {
          const section = config[sectionKey as keyof AppConfig];
          if (!section) return null;

          return (
            <div
              key={sectionKey}
              className="
                p-4 bg-gray-50 dark:bg-gray-900
                border border-gray-200 dark:border-gray-700
                rounded-lg
              "
            >
              <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-1">
                {section.title}
              </h3>
              {section.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {section.description}
                </p>
              )}

              <div className="space-y-4">
                {Object.entries(section.fields).map(([fieldKey, field]) => (
                  <div key={fieldKey}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {fieldKey}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </label>
                    {renderField(sectionKey as keyof AppConfig, fieldKey, field)}
                    {field.description && field.type !== 'boolean' && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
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
