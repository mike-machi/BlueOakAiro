import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { preparePhoto, uploadPhoto, adminPhotoSource } from '../../lib/photos';

interface Props {
  image?: string; imageAlt?: string; name: string; enabled: boolean;
  onChange: (value: { image?: string; imageAlt?: string }) => void;
  onBusyChange: (busy: boolean) => void;
  onPendingChange: (pending: boolean) => void;
}
/** Reusable by staff and future council editors; never writes image data to draft records. */
export default function PhotoField({ image, imageAlt, name, enabled, onChange, onBusyChange, onPendingChange }: Props) {
  const [selection, setSelection] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { setFailed(false); }, [image, selection]);
  useEffect(() => { onPendingChange(Boolean(selection)); }, [selection, onPendingChange]);
  useEffect(() => () => onPendingChange(false), [onPendingChange]);
  const working = (value: boolean) => { setBusy(value); onBusyChange(value); };
  async function select(file?: File) {
    if (!file) return;
    setError(''); setMessage(''); setSelection(null); working(true);
    try {
      const prepared = await preparePhoto(file);
      if (mounted.current) setSelection(prepared);
    } catch (e) { if (mounted.current) setError(e instanceof Error ? e.message : 'Unable to prepare this photo.'); }
    finally { if (mounted.current) working(false); if (input.current) input.current.value = ''; }
  }
  async function store() {
    if (!selection || !enabled) return;
    setError(''); working(true);
    try {
      const receipt = await uploadPhoto(selection);
      if (mounted.current) {
        onChange({ image: receipt.url, imageAlt: imageAlt?.trim() || `Portrait of ${name.trim() || 'person'}` });
        setSelection(null);
        setMessage('Photo stored privately. Finish this editor, save drafts, then separately publish the relevant content or council workspace. Uploading alone does not make a photo public.');
      }
    } catch (e) { if (mounted.current) setError(e instanceof Error ? e.message : 'Upload failed. Your previous photo is unchanged.'); }
    finally { if (mounted.current) working(false); }
  }
  const shown = selection || (image?.startsWith('/api/public/photos/') && !enabled ? undefined : adminPhotoSource(image));
  return <section className="admin-document admin-stack" aria-labelledby="person-photo-heading" aria-busy={busy}>
    <h3 id="person-photo-heading" className="admin-row"><ImagePlus size={18} />Profile photo</h3>
    <p className="admin-help">Choose a JPEG, PNG or WebP photo up to 12 MB and 16 megapixels. We resize it automatically; stored photos are under 384 KB. Existing photos stay unchanged until you save and publish.</p>
    {shown && !failed ? <img src={shown} alt={imageAlt || `Portrait of ${name || 'person'}`} className="h-40 w-32 rounded-lg object-cover border" onError={() => setFailed(true)} /> : <p className="admin-help">{failed ? 'Photo preview could not be loaded. Your saved reference has not been changed.' : 'No photo selected. The directory will show initials.'}</p>}
    <Label htmlFor="person-photo-file">{image ? 'Choose a replacement photo' : 'Choose a photo'}</Label>
    <Input ref={input} id="person-photo-file" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e => void select(e.target.files?.[0])} />
    <Label htmlFor="person-photo-description">Photo description</Label>
    <Input id="person-photo-description" maxLength={300} value={imageAlt || ''} placeholder={name ? `Portrait of ${name}` : 'Briefly describe the person in the photo'} disabled={busy} onChange={e => onChange({ image, imageAlt: e.target.value })} />
    {selection && <p className="admin-help" role="status">Use this photo or discard the selection before saving this person.</p>}
    {selection && <div className="admin-row admin-wrap">
      <Button type="button" disabled={!enabled || busy} onClick={() => void store()}>Use this photo</Button>
      <Button type="button" variant="ghost" disabled={busy} onClick={() => { setSelection(null); setError(''); }}>Discard selection</Button>
    </div>}
    {image && !selection && <Button type="button" variant="outline" disabled={busy} onClick={() => { onChange({ image: undefined, imageAlt: undefined }); setMessage('Photo removed from this editor only. Save and publish to remove it publicly. Stored originals are retained for safety.'); }}><Trash2 size={15} />Remove photo from draft</Button>}
    {!enabled && <p className="admin-help">You can preview a selection here. Storing it requires administrator sign-in, loaded database drafts, and enabled photo storage. Live storage stays disabled until its safety checks are complete.</p>}
    {busy && <div role="status"><div className="admin-loading" /><p className="admin-help">Preparing or securely storing this photo…</p></div>}
    {error && <p className="admin-error" role="alert">{error}</p>}
    {message && <p className="admin-help" role="status">{message}</p>}
  </section>;
}
