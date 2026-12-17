"""Build the local, offline edition with only Python's standard library."""
from pathlib import Path
from base64 import b64encode

base = Path(__file__).resolve().parent
def read(name):
    return (base/name).read_text(encoding='utf-8')

html = read('index.html')
css = read('style.css')
for image in sorted((base/'assets').glob('*.webp')):
    rel = image.relative_to(base).as_posix()
    css = css.replace(rel, 'data:image/webp;base64,'+b64encode((base/rel).read_bytes()).decode('ascii'))
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>'+css+'</style>')
for script in ['engine.js', 'ui.js']:
    html = html.replace(f'<script src="{script}"></script>', '<script>'+read(script)+'</script>')
(base/'BlackTide.html').write_text(html, encoding='utf-8')
