import { useState, useEffect } from 'react';
import { Settings, Cpu } from 'lucide-react';
import { configService } from '@/services/configService';
import { useToast } from '@/hooks/useToast';

const AVAILABLE_MODELS = [
  { id: 'qwen2.5:3b', name: 'Qwen 2.5 3B', size: '2GB', description: 'Fast, lightweight' },
  { id: 'qwen2.5:7b', name: 'Qwen 2.5 7B', size: '4.5GB', description: 'Balanced performance' },
  { id: 'qwen2.5:14b', name: 'Qwen 2.5 14B', size: '9GB', description: 'High quality' },
  { id: 'phi3:mini', name: 'Phi-3 Mini', size: '2.3GB', description: 'Compact, efficient' },
  { id: 'llama3.2:3b', name: 'Llama 3.2 3B', size: '2GB', description: 'Meta\'s lightweight' },
];

export function ModelSelector() {
  const [currentModel, setCurrentModel] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const { success, error: toastError } = useToast();

  useEffect(() => {
    loadCurrentModel();
  }, []);

  const loadCurrentModel = async () => {
    try {
      const config = await configService.getConfig();
      setCurrentModel(config.llm.fields.model?.value || 'qwen2.5:7b');
    } catch (err) {
      console.error('Failed to load current model:', err);
      setCurrentModel('qwen2.5:7b');
    }
  };

  const handleModelChange = async (modelId: string) => {
    setIsLoading(true);
    try {
      await configService.updateConfig({
        llm: {
          title: 'LLM Configuration',
          fields: {
            model: {
              type: 'string',
              value: modelId,
            },
          },
        } as any,
      });
      setCurrentModel(modelId);
      success(`Model changed to ${AVAILABLE_MODELS.find(m => m.id === modelId)?.name}`);
    } catch (err) {
      toastError('Failed to change model');
      console.error('Failed to update model:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <Cpu className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Model Selection
        </h3>
      </div>

      <div className="space-y-2">
        {AVAILABLE_MODELS.map((model) => (
          <button
            key={model.id}
            onClick={() => handleModelChange(model.id)}
            disabled={isLoading}
            className={`
              w-full p-3 rounded-lg border transition-all
              ${
                currentModel === model.id
                  ? 'bg-primary-50 dark:bg-primary-900/30 border-primary-500 dark:border-primary-600'
                  : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
              }
              ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 text-left">
                <div className="font-medium text-sm text-slate-900 dark:text-slate-100">
                  {model.name}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {model.description}
                </div>
              </div>
              <div className="text-xs text-slate-400 dark:text-slate-500 font-mono">
                {model.size}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-4 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
        <div className="flex items-start gap-2">
          <Settings className="w-4 h-4 text-slate-500 dark:text-slate-400 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Model changes apply to new messages. Larger models provide better quality but require more resources.
          </p>
        </div>
      </div>
    </div>
  );
}
