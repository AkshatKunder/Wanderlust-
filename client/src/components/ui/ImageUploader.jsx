import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";

export default function ImageUploader({ file, existingUrl, onChange, error }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const objectUrl = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  const preview = objectUrl || existingUrl;

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  function handleFiles(files) {
    const next = files?.[0];
    if (!next) {
      return;
    }
    if (!["image/jpeg", "image/png", "image/jpg"].includes(next.type)) {
      onChange(null, "Please choose a JPG or PNG image.");
      return;
    }
    onChange(next, "");
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          handleFiles(event.dataTransfer.files);
        }}
        className={`flex w-full flex-col items-center justify-center rounded-3xl border-2 border-dashed px-4 py-10 text-center transition ${
          dragOver ? "border-accent bg-sand" : "border-line bg-card hover:border-accent/60"
        }`}
      >
        {preview ? (
          <img src={preview} alt="Listing preview" className="mb-4 h-48 w-full rounded-2xl object-cover" />
        ) : (
          <ImagePlus className="mb-3 h-10 w-10 text-muted" />
        )}
        <p className="font-medium text-ink">Drag a photo here, or click to upload</p>
        <p className="mt-1 text-sm text-muted">JPG or PNG, shown as the listing cover image.</p>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        className="sr-only"
        onChange={(event) => handleFiles(event.target.files)}
      />
      {error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
