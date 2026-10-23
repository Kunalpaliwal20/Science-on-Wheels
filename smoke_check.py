from pathlib import Path
import json
root=Path(__file__).parent
required=['README.md','docker-compose.yml','prisma/schema.prisma','apps/api/src/server.ts','apps/web/src/main.tsx','services/ai/main.py','public/vijnan-bharati-logo.png']
for f in required:
    p=root/f
    assert p.exists() and p.stat().st_size>0, f'Missing: {f}'
for f in root.rglob('*'):
    if any(p in f.parts for p in ('node_modules', '.git', 'dist', 'build', '.cache')):
        continue
    if f.is_file() and f.suffix in {'.ts','.tsx','.js','.json','.css','.yml'}:
        text=f.read_text(errors='ignore')
        assert 'Science on Wheels' not in text, f'Plural branding found in {f}'
        assert 'Teacher Portal' not in text, f'Teacher portal reference found in {f}'
        assert 'Content Management' not in text, f'Content Management reference found in {f}'
        assert 'Achievement' not in text, f'Achievement reference found in {f}'
        assert 'Participation' not in text, f'Participation reference found in {f}'
        assert 'Engagement' not in text, f'Engagement reference found in {f}'
for f in [root/'package.json',root/'apps/api/package.json',root/'apps/web/package.json']:
    json.loads(f.read_text())
print('SCIENCE ON WHEEL SMOKE CHECK: PASS')
