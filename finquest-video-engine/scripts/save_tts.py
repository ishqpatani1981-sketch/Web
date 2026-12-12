"""Save a Speko audio.synthesize MCP result into public/voice/raw/.

The MCP result is either a saved tool-result JSON (with base64 audio) or a
blob path. Usage:
  python3 scripts/save_tts.py <tool-result.txt|blob.wav> <dest-name>   e.g. v01.hook-b
Prints the synthesis_id (needed for transcription with word timestamps).
"""
import base64, json, os, re, shutil, sys

src, name = sys.argv[1], sys.argv[2]
dest = os.path.join(os.path.dirname(__file__), '..', 'public', 'voice', 'raw', name + '.wav')
os.makedirs(os.path.dirname(dest), exist_ok=True)
if src.endswith('.wav'):
    shutil.copy(src, dest)
    print('copied', dest)
    sys.exit()
items = json.load(open(src))
meta = None
for it in items:
    t = it.get('text', '')
    m = re.search(r'saved to (\S+\.wav)', t)
    if m and os.path.exists(m.group(1)):
        shutil.copy(m.group(1), dest)
    try:
        d = json.loads(t)
        if isinstance(d, dict) and 'synthesis_id' in d:
            meta = d
    except Exception:
        pass
if meta and meta.get('audio_base64') and not os.path.exists(dest):
    open(dest, 'wb').write(base64.b64decode(meta['audio_base64']))
print(json.dumps({k: meta.get(k) for k in ('synthesis_id', 'duration_seconds', 'provider')} if meta else {}), '->', dest)
