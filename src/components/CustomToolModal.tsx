import React, { useState, useRef } from 'react';
import { CustomTool } from '../types';
import { INITIAL_CUSTOM_TOOLS } from '../constants/defaultWorkOrders';
import {
  X,
  Plus,
  Trash2,
  Pin,
  PinOff,
  Check,
  Wrench,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

interface CustomToolModalProps {
  isOpen: boolean;
  onClose: () => void;
  customTools: CustomTool[];
  setCustomTools: React.Dispatch<React.SetStateAction<CustomTool[]>>;
  onSelectTool?: (toolId: string) => void;
}

export const CustomToolModal: React.FC<CustomToolModalProps> = ({
  isOpen,
  onClose,
  customTools,
  setCustomTools,
  onSelectTool,
}) => {
  const [activeTab, setActiveTab] = useState<'import' | 'design'>('import');

  // Form states
  const [newToolName, setNewToolName] = useState('');
  const [newToolLabel, setNewToolLabel] = useState('');
  const [newToolColor, setNewToolColor] = useState('#0284c7');
  const [newToolShape, setNewToolShape] = useState<'circle' | 'rect' | 'custom_icon'>('circle');
  const [importedImageUrl, setImportedImageUrl] = useState<string | null>(null);
  const [symbolSize, setSymbolSize] = useState<number>(34);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const colorPresets = [
    '#0284c7', // Sky
    '#dc2626', // Red
    '#16a34a', // Green
    '#ea580c', // Orange
    '#9333ea', // Purple
    '#0f172a', // Slate/Black
    '#ca8a04', // Gold
    '#0891b2', // Cyan
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Suggest tool name from filename if empty
    if (!newToolName) {
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      setNewToolName(cleanName);
      setNewToolLabel(cleanName.slice(0, 4));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setImportedImageUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolName.trim()) return;

    if (activeTab === 'import' && !importedImageUrl) {
      alert('يرجى اختيار صورة أو ملف رمز مساحي من جهازك أولاً');
      return;
    }

    const newTool: CustomTool = {
      id: `ct-${Date.now()}`,
      name: newToolName.trim(),
      symbolKind: 'custom',
      iconName: activeTab === 'import' ? 'ImageIcon' : 'Wrench',
      color: newToolColor,
      defaultLabel: newToolLabel.trim() || newToolName.trim().slice(0, 3),
      shapeType: activeTab === 'import' ? 'imported_image' : newToolShape,
      imageUrl: activeTab === 'import' && importedImageUrl ? importedImageUrl : undefined,
      imageWidth: symbolSize,
      imageHeight: symbolSize,
      pinned: true,
      isCustom: true,
    };

    setCustomTools((prev) => [...prev, newTool]);
    setNewToolName('');
    setNewToolLabel('');
    setImportedImageUrl(null);

    // If select callback provided, select it immediately
    if (onSelectTool) {
      onSelectTool(newTool.id);
      onClose();
    }
  };

  const handleTogglePin = (id: string) => {
    setCustomTools((prev) =>
      prev.map((t) => (t.id === id ? { ...t, pinned: !t.pinned } : t))
    );
  };

  // Delete any existing symbol (as requested: تمكين حذف رمز موجود)
  const handleDeleteTool = (id: string) => {
    setCustomTools((prev) => prev.filter((t) => t.id !== id));
  };

  const handleRestoreDefaults = () => {
    if (confirm('هل تريد استعادة قائمة الرموز الافتراضية؟')) {
      setCustomTools(INITIAL_CUSTOM_TOOLS);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 font-['Cairo',sans-serif]">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">إدارة الرموز واستيرادها من الجهاز</h2>
              <p className="text-xs text-slate-400">
                استيراد شكل الرمز من جهازك أو تصميمه وحذف أي رمز موجود بسهولة
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-100/80 px-6 pt-3 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('import')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-t-xl transition-all border-t border-x ${
              activeTab === 'import'
                ? 'bg-white text-emerald-700 border-slate-200 shadow-xs'
                : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <Upload className="w-4 h-4 text-emerald-600" />
            <span>استيراد رمز كصورة / ملف من الجهاز</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('design')}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-t-xl transition-all border-t border-x ${
              activeTab === 'design'
                ? 'bg-white text-emerald-700 border-slate-200 shadow-xs'
                : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-600" />
            <span>تصميم رمز مساحي هندسي</span>
          </button>
        </div>

        {/* Creation Form */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 overflow-y-auto">
          <form onSubmit={handleAddTool} className="space-y-4">
            {/* Tab 1: Device Image Upload */}
            {activeTab === 'import' && (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  {/* Image Preview Box */}
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-20 h-20 rounded-xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all shrink-0 bg-white ${
                      importedImageUrl
                        ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                        : 'border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/30'
                    }`}
                    title="انقر لاختيار ملف الرمز من جهازك"
                  >
                    {importedImageUrl ? (
                      <img
                        src={importedImageUrl}
                        alt="معاينة الرمز"
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <div className="text-center p-2">
                        <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                        <span className="text-[10px] font-bold text-slate-500 block leading-tight">
                          اختر ملف
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        استيراد شكل الرمز من الكمبيوتر:
                      </span>
                      {importedImageUrl && (
                        <button
                          type="button"
                          onClick={() => setImportedImageUrl(null)}
                          className="text-[11px] text-rose-600 hover:underline font-bold"
                        >
                          إلغاء الصورة
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500">
                      يدعم ملفات الصور والرسومات الهندسية (SVG، PNG، JPG، WEBP).
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-emerald-500 hover:text-emerald-700 text-slate-700 font-bold text-xs transition-colors shadow-2xs"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{importedImageUrl ? 'تغيير الملف' : 'استعراض من الجهاز...'}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.svg"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>

                {/* Size Selection */}
                <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-200 text-xs">
                  <span className="font-bold text-slate-700">حجم الرمز على الرسم:</span>
                  <div className="flex items-center gap-1.5">
                    {[24, 34, 44, 54].map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSymbolSize(sz)}
                        className={`px-2.5 py-1 rounded-lg font-mono font-bold transition-all ${
                          symbolSize === sz
                            ? 'bg-emerald-600 text-white shadow-2xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {sz}px
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Common Inputs: Name & Label */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  اسم الرمز *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: محول أرضي، غرفة تفتيش، عمود..."
                  value={newToolName}
                  onChange={(e) => setNewToolName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  النص أو الرمز المكتوب تحت الشكل
                </label>
                <input
                  type="text"
                  placeholder="مثال: TR، MH، LP..."
                  value={newToolLabel}
                  onChange={(e) => setNewToolLabel(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden font-mono bg-white"
                />
              </div>
            </div>

            {/* Tab 2: Geometric Shapes */}
            {activeTab === 'design' && (
              <div className="flex items-center justify-between flex-wrap gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">شكل الرمز:</span>
                  <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setNewToolShape('circle')}
                      className={`px-2 py-1 rounded transition-colors ${
                        newToolShape === 'circle'
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      دائرة
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewToolShape('rect')}
                      className={`px-2 py-1 rounded transition-colors ${
                        newToolShape === 'rect'
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      مربع
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewToolShape('custom_icon')}
                      className={`px-2 py-1 rounded transition-colors ${
                        newToolShape === 'custom_icon'
                          ? 'bg-emerald-600 text-white font-bold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      رمز أيقونة
                    </button>
                  </div>
                </div>

                {/* Color Presets */}
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-slate-700">اللون:</span>
                  <div className="flex items-center gap-1">
                    {colorPresets.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewToolColor(c)}
                        className={`w-5 h-5 rounded-full transition-transform ${
                          newToolColor === c ? 'scale-125 ring-2 ring-emerald-500' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>حفظ الرمز وتثبيته في شريط الأدوات</span>
              </button>
            </div>
          </form>
        </div>

        {/* Existing Symbols List with 100% Delete Support */}
        <div className="p-5 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-slate-800">
              الرموز والأدوات الحالية المثبتة ({customTools.length}):
            </h3>
            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="text-[11px] text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1"
              title="إعادة تعيين الرموز الافتراضية"
            >
              <RotateCcw className="w-3 h-3" />
              <span>استعادة الافتراضية</span>
            </button>
          </div>

          <div className="space-y-2">
            {customTools.map((tool) => (
              <div
                key={tool.id}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white transition-colors"
              >
                <div className="flex items-center gap-3">
                  {tool.imageUrl ? (
                    <div className="w-10 h-10 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center p-1 overflow-hidden shrink-0">
                      <img
                        src={tool.imageUrl}
                        alt={tool.name}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-xs shadow-2xs shrink-0"
                      style={{ backgroundColor: tool.color }}
                    >
                      {tool.defaultLabel.slice(0, 3)}
                    </div>
                  )}

                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{tool.name}</h4>
                    <span className="text-[11px] text-slate-400 font-mono">
                      رمز: {tool.defaultLabel} {tool.imageUrl ? '• (مستورد من الجهاز)' : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {onSelectTool && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTool(tool.id);
                        onClose();
                      }}
                      className="px-2.5 py-1 text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors"
                      title="اختيار هذا الرمز للرسم فوراً"
                    >
                      رسم الآن
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleTogglePin(tool.id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition-colors ${
                      tool.pinned
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-slate-50 text-slate-500 border-slate-200'
                    }`}
                    title={tool.pinned ? 'إلغاء التثبيت من الشريط' : 'تثبيت في الشريط'}
                  >
                    {tool.pinned ? (
                      <>
                        <Pin className="w-3.5 h-3.5 text-amber-600" />
                        <span>مثبت</span>
                      </>
                    ) : (
                      <>
                        <PinOff className="w-3.5 h-3.5" />
                        <span>مخفي</span>
                      </>
                    )}
                  </button>

                  {/* Red Delete Button enabled for ALL symbols */}
                  <button
                    type="button"
                    onClick={() => handleDeleteTool(tool.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:text-white hover:bg-rose-600 border border-rose-200 hover:border-rose-600 transition-colors"
                    title={`حذف رمز "${tool.name}" نهائياً`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            {customTools.length === 0 && (
              <div className="text-center py-6 text-slate-400 text-xs">
                لا توجد رموز حالياً. يمكنك استيراد رمز جديد من الجهاز أعلاه أو استعادة الرموز الافتراضية.
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-3 flex justify-between items-center text-xs">
          <span className="text-slate-500">
            💡 يمكنك حذف أي رمز موجود بالنقر على أيقونة الحذف الحمراء بجانبه.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
