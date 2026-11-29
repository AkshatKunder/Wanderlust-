import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { MAX_UPLOAD_BYTES, shrinkImage } from "../../utils/image";
import Photo from "./Photo";

export default function ImageUploader({ file, existingUrl, onChange, error }) {
  const inputRef = useRef(null);
  const [preparing, setPreparing] = useState(false);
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

  async function handleFiles(files) {
    const next = files?.[0];
    if (!next) {
      return;
    }
    if (!["image/jpeg", "image/png", "image/jpg"].includes(next.type)) {
      onChange(null, "Please choose a JPG or PNG image.");
      return;
    }
    setPreparing(true);
    try {
      const ready = await shrinkImage(next);
      if (ready.size > MAX_UPLOAD_BYTES) {
        onChange(null, "That photo is too large. Please choose one under 4 MB.");
      } else {
        onChange(ready, "");
      }
    } catch {
      onChange(null, "That photo could not be read. Please try another one.");
    } finally {
      setPreparing(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        disabled={preparing}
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
          dragOver ? "border-accent bg-sand" : "border-line bg-paper hover:border-accent/60"
        }`}
      >
        {preview ? (
          <Photo src={preview} alt="Listing preview" className="mb-4 aspect-video w-full rounded-2xl" />
        ) : (
          <ImagePlus className="mb-3 h-10 w-10 text-muted" />
        )}
        <p className="font-medium text-ink">{preparing ? "Preparing photo..." : preview ? "Click or drop to replace the photo" : "Drag a photo here, or click to upload"}</p>
        <p className="mt-1 text-sm text-muted">JPG or PNG. Large photos are resized for you.</p>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg"
        tabIndex={-1}
        aria-label="Cover image file"
        className="sr-only"
        onChange={(event) => {
          handleFiles([...event.target.files]);
          event.target.value = "";
        }}
      />
      {error ? <p className="mt-2 text-sm text-danger">{error}</p> : null}
    </div>
  );
}
