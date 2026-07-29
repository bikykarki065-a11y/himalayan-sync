import { useRef, useState, useCallback, DragEvent, ChangeEvent } from "react";
import { Upload, Image as ImageIcon, X } from "lucide-react";
import { toast } from "sonner";

const MAX_FILE_MB = 4;
const MAX_BYTES = MAX_FILE_MB * 1024 * 1024;

const readAsDataURL = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });

interface BaseProps {
  className?: string;
  accept?: string;
  label?: string;
}

interface SingleProps extends BaseProps {
  multiple?: false;
  value?: string | null;
  onChange: (dataUrl: string | null) => void;
}

interface MultiProps extends BaseProps {
  multiple: true;
  onChange: (dataUrls: string[]) => void;
}

export const FileDropzone = (props: SingleProps | MultiProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleFiles = useCallback(async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setBusy(true);
    try {
      const valid = files.filter((f) => {
        if (f.size > MAX_BYTES) {
          toast.error(`${f.name} is over ${MAX_FILE_MB}MB and was skipped`);
          return false;
        }
        return true;
      });
      const urls = await Promise.all(valid.map(readAsDataURL));
      if (props.multiple) (props as MultiProps).onChange(urls);
      else (props as SingleProps).onChange(urls[0] ?? null);
    } catch (e) {
      toast.error("Failed to read file");
    } finally {
      setBusy(false);
    }
  }, [props]);

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const single = !props.multiple ? (props as SingleProps).value : null;

  return (
    <div className={props.className}>
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`group relative cursor-pointer rounded-xl border-2 border-dashed transition-all p-5 flex flex-col items-center justify-center text-center ${
          dragOver
            ? "border-accent bg-accent/10"
            : "border-white/15 bg-[#0a0a0f] hover:border-accent/50 hover:bg-white/[0.03]"
        }`}
      >
        {single ? (
          <div className="w-full flex items-center gap-3">
            <img src={single} alt="" className="w-16 h-16 rounded-lg object-cover border border-white/10" />
            <div className="flex-1 text-left">
              <p className="text-xs text-gray-300">Image uploaded</p>
              <p className="text-[10px] text-gray-500">Click or drop a new file to replace</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); (props as SingleProps).onChange(null); }}
              className="text-gray-400 hover:text-red-400"
              title="Remove"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <>
            <div className="w-10 h-10 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center mb-2">
              {busy ? <ImageIcon className="h-5 w-5 text-accent animate-pulse" /> : <Upload className="h-5 w-5 text-accent" />}
            </div>
            <p className="text-sm font-medium text-white">
              {busy ? "Reading files…" : props.label || (props.multiple ? "Drop images here or click to upload" : "Drop an image here or click to upload")}
            </p>
            <p className="text-[10px] text-gray-500 mt-1">PNG, JPG, WebP · up to {MAX_FILE_MB}MB each</p>
          </>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={props.accept ?? "image/*"}
          multiple={!!props.multiple}
          className="hidden"
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
};

export default FileDropzone;
